import React, { useState, useEffect, useContext } from 'react';
import { Search, SlidersHorizontal, ShoppingBag, Check } from 'lucide-react';
import { CartContext } from '../context/CartContext';
import './Menu.css';

const Menu = () => {
  const { addToCart } = useContext(CartContext);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [addedItemIds, setAddedItemIds] = useState({});

  const categories = ['All', 'Starter', 'Main Course', 'Dessert', 'Beverages'];

  useEffect(() => {
    const fetchFoods = async () => {
      try {
        setLoading(true);
        const res = await fetch('http://localhost:5000/api/food');
        if (res.ok) {
          const data = await res.json();
          setFoods(data);
        }
      } catch (error) {
        console.error('Error fetching menu items:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFoods();
  }, []);

  const handleAddToCart = (food) => {
    addToCart(food);
    const id = food._id || food.id;
    // Trigger tick animation on clicked button
    setAddedItemIds(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setAddedItemIds(prev => ({ ...prev, [id]: false }));
    }, 1500);
  };

  // Filter and sort items
  const filteredFoods = foods
    .filter((food) => {
      const matchesCategory = category === 'All' || food.category === category;
      const matchesSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            food.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return 0; // Default sorting
    });

  return (
    <div className="menu-page">
      {/* Visual Banner */}
      <div className="menu-banner">
        <div className="banner-overlay" />
        <div className="banner-content">
          <span className="banner-tag">FINE CUISINE</span>
          <h2>The Sterling Platter</h2>
          <p>Browse our culinary directory of Michelin-inspired courses</p>
        </div>
      </div>

      <div className="menu-container">
        {/* Controls Layout */}
        <div className="menu-controls">
          {/* Search */}
          <div className="search-bar-wrapper">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search dishes (e.g. Wagyu, Soufflé...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Sort selection */}
          <div className="sort-wrapper">
            <SlidersHorizontal size={16} className="sort-icon" />
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="default">Sort: Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Selector Tabs */}
        <div className="category-tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`category-tab-btn ${category === cat ? 'active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Main List */}
        {loading ? (
          <div className="menu-loading">
            <div className="spinner-gold" />
            <p>Polishing the gold plates...</p>
          </div>
        ) : filteredFoods.length === 0 ? (
          <div className="menu-no-results">
            <p>No culinary selections match your search criteria.</p>
            <span>Try adjusting your filters or category choice.</span>
          </div>
        ) : (
          <div className="menu-grid">
            {filteredFoods.map((food) => {
              const id = food._id || food.id;
              const isAdded = addedItemIds[id];
              return (
                <div key={id} className={`menu-food-card ${!food.available ? 'out-of-stock' : ''}`}>
                  <div className="food-card-img-wrapper">
                    <img src={food.image} alt={food.name} className="food-card-img" />
                    {!food.available && <span className="oos-badge">Sold Out</span>}
                    <span className="food-card-category">{food.category}</span>
                  </div>
                  
                  <div className="food-card-body">
                    <div className="food-card-title-row">
                      <h3>{food.name}</h3>
                      <span className="food-card-price">₹{Number(food.price).toFixed(2)}</span>
                    </div>
                    <p className="food-card-desc">{food.description}</p>
                    
                    <button
                      className={`add-to-cart-btn ${isAdded ? 'success-btn' : ''}`}
                      onClick={() => handleAddToCart(food)}
                      disabled={!food.available}
                    >
                      {isAdded ? (
                        <>
                          <Check size={16} /> Added
                        </>
                      ) : (
                        <>
                          <ShoppingBag size={16} /> Add to Platter
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Menu;
