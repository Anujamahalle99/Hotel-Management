import bcrypt from 'bcryptjs';
import UserModel from '../models/userModel.js';
import FoodModel from '../models/foodModel.js';

const seedData = async () => {
  try {
    // 1. Seed Users (Admin & Guest)
    const users = await UserModel.find({});
    
    if (users.length === 0) {
      console.log('Seeding default users...');
      const salt = await bcrypt.genSalt(10);
      const adminPassword = await bcrypt.hash('admin123', salt);
      const guestPassword = await bcrypt.hash('guest123', salt);

      // Create Admin
      await UserModel.create({
        name: 'Alexander Sterling',
        email: 'admin@luxury.com',
        password: adminPassword,
        role: 'admin',
        phone: '+1 (555) 019-2834',
        address: '100 Golden Crest Plaza, Suite 900'
      });

      // Create Guest User
      await UserModel.create({
        name: 'Victoria Vance',
        email: 'guest@luxury.com',
        password: guestPassword,
        role: 'user',
        phone: '+1 (555) 014-9988',
        address: '742 Evergreen Terrace, Springfield'
      });

      console.log('Default users seeded successfully.');
    }

    // 2. Seed Foods
    const foods = await FoodModel.find({});
    
    // Clear and update the food collection if it is less than 20 items (expanded menu check)
    if (foods.length < 20) {
      console.log('Clearing old food list and re-seeding with expanded luxury menu...');
      for (const f of foods) {
        await FoodModel.findByIdAndDelete(f._id || f.id);
      }
      
      const seedFoods = [
        // Starters
        {
          name: 'Truffle Butter Garlic Bread',
          description: 'Artisanal sourdough toasted with black truffle-infused butter, roasted garlic confit, and Parmigiano-Reggiano.',
          price: 250.00,
          image: 'https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=600&q=80',
          category: 'Starter',
          available: true
        },
        {
          name: 'Golden Crispy Calamari',
          description: 'Tender squid dusted with spiced rice flour, flash-fried, served with saffron-infused aioli and charred lemon.',
          price: 480.00,
          image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
          category: 'Starter',
          available: true
        },
        {
          name: 'Oscietra Caviar & Blinis',
          description: 'Luxurious classic service with warm buckwheat buckwheat pancakes, chives, organic egg white, egg yolk, and crème fraîche.',
          price: 2500.00,
          image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
          category: 'Starter',
          available: true
        },
        {
          name: 'Cardamom Paneer Tikka',
          description: 'Cubes of fresh cottage cheese marinated in a rich cardamom-infused yoghurt, slow-cooked in a traditional clay oven.',
          price: 350.00,
          image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=600&q=80',
          category: 'Starter',
          available: true
        },
        {
          name: 'Rosemary Lamb Croquettes',
          description: 'Crisp-coated pulled lamb shoulder cooked with fresh rosemary, garlic, and served with a mint Greek yoghurt dip.',
          price: 490.00,
          image: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=600&q=80',
          category: 'Starter',
          available: true
        },
        {
          name: 'Avocado Citrus Tartare',
          description: 'Diced Hass avocados mixed with hand-pressed citrus juices, cucumber, organic micro-greens, served with gold-dusted sesame wafers.',
          price: 320.00,
          image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
          category: 'Starter',
          available: true
        },
        
        // Mains
        {
          name: 'A5 Wagyu Ribeye Steak',
          description: '10oz Grade A5 Japanese Wagyu steak grilled to medium-rare, served with smoked rosemary butter and gold-dusted sea salt.',
          price: 4500.00,
          image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
          category: 'Main Course',
          available: true
        },
        {
          name: 'Lobster Thermidor',
          description: 'Atlantic lobster tail meat baked in a rich cognac-infused cream sauce, finished with Gruyère cheese gratin.',
          price: 2800.00,
          image: 'https://images.unsplash.com/photo-1553618531-9a0ca8a5b413?auto=format&fit=crop&w=600&q=80',
          category: 'Main Course',
          available: true
        },
        {
          name: 'Saffron & Asparagus Risotto',
          description: 'Aborio rice slowly cooked in rich vegetable broth, infused with Persian saffron, finished with fresh asparagus and aged pecorino.',
          price: 1200.00,
          image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?auto=format&fit=crop&w=600&q=80',
          category: 'Main Course',
          available: true
        },
        {
          name: 'Royal Awadhi Chicken Biryani',
          description: 'Fragrant basmati rice layered with tender marinated chicken, saffron strands, and aromatic spices, slow-cooked under dum.',
          price: 850.00,
          image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
          category: 'Main Course',
          available: true
        },
        {
          name: 'Shahi Paneer Lababdar',
          description: 'Cottage cheese chunks cooked in a rich, velvety onion-tomato gravy with cashew paste and a touch of fresh cream.',
          price: 650.00,
          image: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&w=600&q=80',
          category: 'Main Course',
          available: true
        },
        {
          name: 'Dal Makhani & Truffle Naan',
          description: 'Slow-cooked black lentils simmered overnight with butter and cream, served with fresh clay oven flatbread brushed with black truffle oil.',
          price: 550.00,
          image: 'https://images.unsplash.com/photo-1585938338392-50a5d22ebb18?auto=format&fit=crop&w=600&q=80',
          category: 'Main Course',
          available: true
        },
        {
          name: 'New Zealand Lamb Chops',
          description: 'Premium lamb chops marinated in herbs and Dijon mustard, grilled to tender perfection, served with roasted potatoes.',
          price: 1950.00,
          image: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?auto=format&fit=crop&w=600&q=80',
          category: 'Main Course',
          available: true
        },
        {
          name: 'Wild Mushroom Ravioli',
          description: 'Handmade ravioli stuffed with wild porcini mushrooms, tossed in a luxurious black truffle cream reduction.',
          price: 950.00,
          image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80',
          category: 'Main Course',
          available: true
        },
        
        // Desserts
        {
          name: 'Gold Leaf Chocolate Soufflé',
          description: '72% dark Valrhona chocolate soufflé baked fresh, topped with edible 24k gold leaf, served with Madagascar vanilla bean ice cream.',
          price: 450.00,
          image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80',
          category: 'Dessert',
          available: true
        },
        {
          name: 'Tiramisu Royale',
          description: 'Espresso-soaked ladyfingers layered with rich mascarpone zabaglione, dusted with dark cocoa and dark chocolate shavings.',
          price: 380.00,
          image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80',
          category: 'Dessert',
          available: true
        },
        {
          name: 'Cardamom & Rose Crème Brûlée',
          description: 'Silky custard infused with green cardamom and organic rosewater, topped with a crisp caramelized sugar crust and pistachio flakes.',
          price: 350.00,
          image: 'https://images.unsplash.com/photo-1516685018646-549198525c1b?auto=format&fit=crop&w=600&q=80',
          category: 'Dessert',
          available: true
        },
        {
          name: 'Saffron Rasmalai Caviar',
          description: 'Rich condensed milk dumplings soaked in saffron-infused rabri, garnished with molecular rosewater pearls and almonds.',
          price: 320.00,
          image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
          category: 'Dessert',
          available: true
        },
        {
          name: 'Vanilla Panna Cotta',
          description: 'Velvety Madagascan vanilla bean panna cotta served with a fresh strawberry-basil compote and gold lace crisp.',
          price: 360.00,
          image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80',
          category: 'Dessert',
          available: true
        },
        {
          name: 'Warm Pistachio Lava Cake',
          description: 'Decadent warm cake filled with a gooey pistachio white chocolate core, served with salted caramel ice cream.',
          price: 420.00,
          image: 'https://images.unsplash.com/photo-1515037893149-de7f840978e2?auto=format&fit=crop&w=600&q=80',
          category: 'Dessert',
          available: true
        },
        
        // Beverages
        {
          name: 'Imperial Gold Champagne',
          description: 'A premium bottle glass of Dom Pérignon Vintage Champagne, served chilled with fresh gold-sprinkled strawberries.',
          price: 1500.00,
          image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
          category: 'Beverages',
          available: true
        },
        {
          name: 'Salted Caramel Espresso Martini',
          description: 'House blend cold brew, high-grade vodka, Kahlúa, and vanilla syrup, finished with a salted caramel gold rim.',
          price: 550.00,
          image: 'https://images.unsplash.com/photo-1542849187-5ec6ea5e6a27?auto=format&fit=crop&w=600&q=80',
          category: 'Beverages',
          available: true
        },
        {
          name: 'Smoked Oak Old Fashioned',
          description: 'Premium Kentucky bourbon, Angostura bitters, and single-origin maple syrup, smoked tableside with white oak chips.',
          price: 650.00,
          image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=600&q=80',
          category: 'Beverages',
          available: true
        },
        {
          name: 'Rosewater Shahi Lassi',
          description: 'Thick churned sweet yoghurt flavored with fragrant rosewater, saffron strands, and crushed almonds.',
          price: 220.00,
          image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=600&q=80',
          category: 'Beverages',
          available: true
        },
        {
          name: 'Mint Basil Virgin Cooler',
          description: 'A refreshing mocktail made with muddled mint leaves, fresh sweet basil, lime juice, and carbonated soda.',
          price: 250.00,
          image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80',
          category: 'Beverages',
          available: true
        },
        {
          name: 'Saffron Masala Chai',
          description: 'Strong brewed tea infused with saffron, cardamom, ginger, and cloves, served with organic raw honey.',
          price: 180.00,
          image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
          category: 'Beverages',
          available: true
        }
      ];

      for (const item of seedFoods) {
        await FoodModel.create(item);
      }
      console.log('Expanded food items seeded successfully.');
    }
  } catch (error) {
    console.error('Database seeding failed:', error);
  }
};

export default seedData;
