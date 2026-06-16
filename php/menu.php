<?php
// php/menu.php
require_once 'config/db.php';

// Direct data pull in PHP to seed JS
$all_foods = get_collection('food');

$page_title = "Our Exquisite Menu";
$extra_css = ["menu.css"];
require 'includes/header.php';
?>

<div class="menu-page">
    <!-- Banner -->
    <div class="menu-banner">
        <div class="banner-overlay"></div>
        <div class="banner-content fade-in">
            <span class="banner-tag">SIGNATURE FLAVORS</span>
            <h2>The Royal Culinary Collection</h2>
            <p>Savor hand-crafted culinary masterpieces prepared by our award-winning master chefs.</p>
        </div>
    </div>

    <div class="menu-container">
        <!-- Search & Sorting controls -->
        <div class="menu-controls fade-in">
            <div class="search-bar-wrapper">
                <i data-lucide="search" class="search-icon" style="width:20px; height:20px;"></i>
                <input type="text" id="menuSearchInput" placeholder="Search our creations (e.g. Wagyu, Lobster, Soufflé)...">
            </div>
            
            <div class="sort-wrapper">
                <i data-lucide="sliders-horizontal" class="sort-icon" style="width:18px; height:18px;"></i>
                <select id="menuSortSelect">
                    <option value="default">Default Sorting</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                </select>
            </div>
        </div>

        <!-- Category Filter Tabs -->
        <div class="category-tabs fade-in">
            <button class="category-tab-btn active" data-category="all">All Dishes</button>
            <button class="category-tab-btn" data-category="starter">Starters</button>
            <button class="category-tab-btn" data-category="main course">Mains</button>
            <button class="category-tab-btn" data-category="dessert">Desserts</button>
            <button class="category-tab-btn" data-category="beverages">Beverages</button>
        </div>

        <!-- Menu Grid -->
        <div class="menu-grid" id="menuGridContainer">
            <!-- Populated dynamically by JS -->
        </div>

        <!-- No Results -->
        <div class="menu-no-results" id="menuNoResults" style="display: none;">
            <i data-lucide="search-code" style="width:48px; height:48px; opacity:0.5; margin-bottom:15px; color:var(--gold-primary);"></i>
            <p>No Culinary Masterpieces Found</p>
            <span>Try adjusting your search terms or category filters.</span>
        </div>
    </div>
</div>

<script>
document.addEventListener('DOMContentLoaded', () => {
    // Seeded data from PHP
    const foods = <?php echo json_encode($all_foods); ?>;
    
    let currentCategory = 'all';
    let searchQuery = '';
    let sortOption = 'default';

    const searchInput = document.getElementById('menuSearchInput');
    const sortSelect = document.getElementById('menuSortSelect');
    const categoryBtns = document.querySelectorAll('.category-tab-btn');
    const gridContainer = document.getElementById('menuGridContainer');
    const noResultsEl = document.getElementById('menuNoResults');

    function renderMenu() {
        // 1. Filter
        let filtered = foods.filter(item => {
            const matchesCategory = currentCategory === 'all' || item.category.toLowerCase() === currentCategory.toLowerCase();
            const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                  item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  item.category.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });

        // 2. Sort
        if (sortOption === 'price-asc') {
            filtered.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
        } else if (sortOption === 'price-desc') {
            filtered.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
        }

        // 3. Render
        if (filtered.length === 0) {
            gridContainer.style.display = 'none';
            noResultsEl.style.display = 'block';
            if (typeof lucide !== 'undefined') lucide.createIcons();
            return;
        }

        gridContainer.style.display = 'grid';
        noResultsEl.style.display = 'none';

        let html = '';
        filtered.forEach(dish => {
            const isOOS = dish.available === false || dish.available === "false";
            
            html += `
                <div class="menu-food-card ${isOOS ? 'out-of-stock' : ''}">
                    <div class="food-card-img-wrapper">
                        <img src="${dish.image}" alt="${dish.name}" class="food-card-img" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80'">
                        <span class="food-card-category">${dish.category}</span>
                        ${isOOS ? '<div class="oos-badge">Sold Out</div>' : ''}
                    </div>
                    <div class="food-card-body">
                        <div class="food-card-title-row">
                            <h3>${dish.name}</h3>
                            <span class="food-card-price">₹${parseFloat(dish.price).toFixed(2)}</span>
                        </div>
                        <p class="food-card-desc">${dish.description}</p>
                        <button class="add-to-cart-btn" id="addBtn-${dish._id}" onclick="handleCartAdd('${dish._id}', '${escapeHtml(dish.name)}', ${dish.price}, '${escapeHtml(dish.image)}')">
                            <i data-lucide="plus" style="width:14px; height:14px;"></i> Add to Cart
                        </button>
                    </div>
                </div>
            `;
        });

        gridContainer.innerHTML = html;
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    window.handleCartAdd = (id, name, price, image) => {
        // Call global addToCart
        addToCart({ id, name, price, image });
        
        // Show subtle button micro-animation success
        const btn = document.getElementById(`addBtn-${id}`);
        if (btn) {
            btn.classList.add('success-btn');
            btn.innerHTML = `<i data-lucide="check" style="width:14px; height:14px;"></i> Added!`;
            if (typeof lucide !== 'undefined') lucide.createIcons();
            
            setTimeout(() => {
                btn.classList.remove('success-btn');
                btn.innerHTML = `<i data-lucide="plus" style="width:14px; height:14px;"></i> Add to Cart`;
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }, 1500);
        }
    };

    function escapeHtml(str) {
        return str
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Event Listeners
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderMenu();
    });

    sortSelect.addEventListener('change', (e) => {
        sortOption = e.target.value;
        renderMenu();
    });

    categoryBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            categoryBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentCategory = e.target.dataset.category;
            renderMenu();
        });
    });

    // Run initial render
    renderMenu();
});
</script>

<?php require 'includes/footer.php'; ?>
