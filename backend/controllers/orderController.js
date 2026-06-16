import OrderModel from '../models/orderModel.js';

// Helper to generate a tracking number
const generateTrackingNumber = () => {
  return 'LXS-' + Math.random().toString(36).substring(2, 9).toUpperCase();
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const addOrderItems = async (req, res) => {
  const {
    items,
    shippingAddress,
    paymentMethod,
    totalAmount
  } = req.body;

  try {
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }

    // Process payment simulation:
    // If Cash on Delivery, paymentStatus is Pending.
    // If Card or UPI, we simulate successful payment for now.
    const paymentStatus = paymentMethod === 'COD' ? 'Pending' : 'Paid';

    const order = await OrderModel.create({
      user: req.user.id,
      userName: req.user.name,
      items,
      shippingAddress,
      paymentMethod,
      paymentStatus,
      totalAmount: Number(totalAmount),
      trackingNumber: generateTrackingNumber(),
      date: new Date()
    });

    res.status(201).json(order);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Server error creating order' });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res) => {
  try {
    const order = await OrderModel.findById(req.params.id);

    if (order) {
      // Allow only the owner or an admin to view the order
      if (order.user !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to view this order' });
      }
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    console.error('Get order by id error:', error);
    res.status(500).json({ message: 'Server error retrieving order details' });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res) => {
  try {
    const orders = await OrderModel.find({ user: req.user.id });
    res.json(orders);
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({ message: 'Server error retrieving your orders' });
  }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
export const getOrders = async (req, res) => {
  try {
    const orders = await OrderModel.find({});
    res.json(orders);
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ message: 'Server error retrieving all orders' });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res) => {
  const { orderStatus, paymentStatus } = req.body;

  try {
    const order = await OrderModel.findById(req.params.id);

    if (order) {
      const updateData = {};
      if (orderStatus) updateData.orderStatus = orderStatus;
      if (paymentStatus) updateData.paymentStatus = paymentStatus;

      const updatedOrder = await OrderModel.findByIdAndUpdate(req.params.id, updateData, { new: true });
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ message: 'Server error updating order' });
  }
};

// @desc    Get order statistics (Admin Dashboard)
// @route   GET /api/orders/stats/summary
// @access  Private/Admin
export const getOrderStats = async (req, res) => {
  try {
    const orders = await OrderModel.find({});
    
    let totalRevenue = 0;
    let activeOrdersCount = 0;
    let completedOrdersCount = 0;

    orders.forEach(order => {
      // Count Revenue (paid orders or COD that are delivered/active)
      if (order.paymentStatus === 'Paid' || order.orderStatus === 'Delivered') {
        totalRevenue += order.totalAmount;
      }
      
      if (order.orderStatus === 'Delivered') {
        completedOrdersCount++;
      } else {
        activeOrdersCount++;
      }
    });

    // Generate standard sales analytics over time (mocked/grouped or aggregated)
    // We'll create a 7-day sales list ending today.
    const salesOverTime = [];
    const dateMap = {};

    // Initialize map for the last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dateMap[dateStr] = 0;
    }

    orders.forEach(order => {
      const orderDate = new Date(order.createdAt || order.date);
      const dateStr = orderDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dateMap[dateStr] !== undefined) {
        dateMap[dateStr] += order.totalAmount;
      }
    });

    Object.keys(dateMap).forEach(key => {
      salesOverTime.push({ name: key, sales: dateMap[key] });
    });

    res.json({
      totalRevenue,
      totalOrders: orders.length,
      activeOrders: activeOrdersCount,
      completedOrders: completedOrdersCount,
      salesChart: salesOverTime
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Server error retrieving dashboard statistics' });
  }
};
