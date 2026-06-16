<?php
// php/api/order.php
require_once __DIR__ . '/../config/db.php';

if (!is_logged_in()) {
    json_response(['message' => 'Unauthorized. Please login first.'], 401);
}

$method = $_SERVER['REQUEST_METHOD'];
$logged_user = get_logged_in_user();

if ($method === 'GET') {
    $orders = get_collection('orders');
    $action = isset($_GET['action']) ? $_GET['action'] : '';

    if (is_admin()) {
        if ($action === 'summary') {
            // Calculate statistics
            $totalRevenue = 0;
            $activeOrdersCount = 0;
            $completedOrdersCount = 0;

            foreach ($orders as $order) {
                // Count Revenue (paid orders or COD that are delivered)
                $paymentStatus = isset($order['paymentStatus']) ? $order['paymentStatus'] : '';
                $orderStatus = isset($order['orderStatus']) ? $order['orderStatus'] : 'Placed';
                $totalAmount = isset($order['totalAmount']) ? floatval($order['totalAmount']) : 0;

                if ($paymentStatus === 'Paid' || $orderStatus === 'Delivered') {
                    $totalRevenue += $totalAmount;
                }

                if ($orderStatus === 'Delivered') {
                    $completedOrdersCount++;
                } else {
                    $activeOrdersCount++;
                }
            }

            // Generate 7-day sales
            $salesChart = [];
            $dateMap = [];
            for ($i = 6; $i >= 0; $i--) {
                $d = new DateTime();
                $d->modify("-$i days");
                $dateStr = $d->format('M j');
                $dateMap[$dateStr] = 0;
            }

            foreach ($orders as $order) {
                $dateVal = isset($order['createdAt']) ? $order['createdAt'] : (isset($order['date']) ? $order['date'] : '');
                if (!$dateVal) continue;
                
                $orderDate = new DateTime($dateVal);
                $dateStr = $orderDate->format('M j');
                if (isset($dateMap[$dateStr])) {
                    $dateMap[$dateStr] += floatval($order['totalAmount']);
                }
            }

            foreach ($dateMap as $key => $val) {
                $salesChart[] = ['name' => $key, 'sales' => $val];
            }

            json_response([
                'totalRevenue' => $totalRevenue,
                'totalOrders' => count($orders),
                'activeOrders' => $activeOrdersCount,
                'completedOrders' => $completedOrdersCount,
                'salesChart' => $salesChart
            ]);
        }

        if ($action === 'myorders') {
            $my_orders = array_filter($orders, function($o) use ($logged_user) {
                return isset($o['user']) && $o['user'] === $logged_user['_id'];
            });
            json_response(array_values($my_orders));
        }

        // Default Admin: return all orders
        json_response($orders);
    } else {
        // Normal User: return only user's orders
        $my_orders = array_filter($orders, function($o) use ($logged_user) {
            return isset($o['user']) && $o['user'] === $logged_user['_id'];
        });
        json_response(array_values($my_orders));
    }
}

$input = json_decode(file_get_contents('php://input'), true);

if ($method === 'POST') {
    $items = isset($input['items']) ? $input['items'] : [];
    $shippingAddress = isset($input['shippingAddress']) ? trim($input['shippingAddress']) : '';
    $paymentMethod = isset($input['paymentMethod']) ? trim($input['paymentMethod']) : '';
    $totalAmount = isset($input['totalAmount']) ? floatval($input['totalAmount']) : 0;

    if (empty($items)) {
        json_response(['message' => 'No order items'], 400);
    }

    $paymentStatus = $paymentMethod === 'COD' ? 'Pending' : 'Paid';
    $trackingNumber = 'LXS-' . strtoupper(substr(uniqid(), 7, 7));

    $orders = get_collection('orders');
    $new_order = [
        '_id' => generate_id(),
        'user' => $logged_user['_id'],
        'userName' => $logged_user['name'],
        'items' => $items,
        'shippingAddress' => $shippingAddress,
        'paymentMethod' => $paymentMethod,
        'paymentStatus' => $paymentStatus,
        'orderStatus' => 'Placed',
        'totalAmount' => $totalAmount,
        'trackingNumber' => $trackingNumber,
        'date' => date(DATE_ATOM),
        'createdAt' => date(DATE_ATOM),
        'updatedAt' => date(DATE_ATOM)
    ];

    $orders[] = $new_order;
    save_collection('orders', $orders);
    json_response($new_order, 201);
}

if ($method === 'PUT') {
    if (!is_admin()) {
        json_response(['message' => 'Not authorized as admin'], 403);
    }

    $id = isset($_GET['id']) ? trim($_GET['id']) : '';
    if (empty($id)) {
        json_response(['message' => 'Order ID is required'], 400);
    }

    $orders = get_collection('orders');
    $updated_order = null;

    foreach ($orders as &$o) {
        if ($o['_id'] === $id) {
            if (isset($input['orderStatus'])) $o['orderStatus'] = trim($input['orderStatus']);
            if (isset($input['paymentStatus'])) $o['paymentStatus'] = trim($input['paymentStatus']);
            
            $o['updatedAt'] = date(DATE_ATOM);
            $updated_order = $o;
            break;
        }
    }

    if ($updated_order) {
        save_collection('orders', $orders);
        json_response($updated_order);
    }

    json_response(['message' => 'Order not found'], 404);
}

json_response(['message' => 'Invalid Request Method'], 405);
?>
