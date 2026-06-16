<?php
// php/api/booking.php
require_once __DIR__ . '/../config/db.php';

if (!is_logged_in()) {
    json_response(['message' => 'Unauthorized. Please login first.'], 401);
}

$method = $_SERVER['REQUEST_METHOD'];
$logged_user = get_logged_in_user();

if ($method === 'GET') {
    $bookings = get_collection('bookings');
    
    // Check if it's admin or normal user requesting
    $action = isset($_GET['action']) ? $_GET['action'] : '';
    if (is_admin() && $action !== 'mybookings') {
        // Return all bookings
        json_response($bookings);
    } else {
        // Return only bookings of this user
        $my_bookings = array_filter($bookings, function($b) use ($logged_user) {
            return isset($b['user']) && $b['user'] === $logged_user['_id'];
        });
        json_response(array_values($my_bookings));
    }
}

$input = json_decode(file_get_contents('php://input'), true);

if ($method === 'POST') {
    $name = isset($input['name']) ? trim($input['name']) : '';
    $email = isset($input['email']) ? trim($input['email']) : '';
    $phone = isset($input['phone']) ? trim($input['phone']) : '';
    $date = isset($input['date']) ? trim($input['date']) : '';
    $timeSlot = isset($input['timeSlot']) ? trim($input['timeSlot']) : '';
    $guests = isset($input['guests']) ? intval($input['guests']) : 0;

    if (empty($name) || empty($email) || empty($phone) || empty($date) || empty($timeSlot) || $guests <= 0) {
        json_response(['message' => 'All booking fields are required'], 400);
    }

    $bookings = get_collection('bookings');
    $new_booking = [
        '_id' => generate_id(),
        'user' => $logged_user['_id'],
        'name' => $name,
        'email' => $email,
        'phone' => $phone,
        'date' => $date,
        'timeSlot' => $timeSlot,
        'guests' => $guests,
        'tableNumber' => 'Unassigned',
        'status' => 'Pending',
        'createdAt' => date(DATE_ATOM),
        'updatedAt' => date(DATE_ATOM)
    ];

    $bookings[] = $new_booking;
    save_collection('bookings', $bookings);
    json_response($new_booking, 201);
}

if ($method === 'PUT') {
    if (!is_admin()) {
        json_response(['message' => 'Not authorized as admin'], 403);
    }

    $id = isset($_GET['id']) ? trim($_GET['id']) : '';
    if (empty($id)) {
        json_response(['message' => 'Reservation ID is required'], 400);
    }

    $bookings = get_collection('bookings');
    $updated_booking = null;

    foreach ($bookings as &$b) {
        if ($b['_id'] === $id) {
            if (isset($input['status'])) $b['status'] = trim($input['status']);
            if (isset($input['tableNumber'])) $b['tableNumber'] = trim($input['tableNumber']);
            
            $b['updatedAt'] = date(DATE_ATOM);
            $updated_booking = $b;
            break;
        }
    }

    if ($updated_booking) {
        save_collection('bookings', $bookings);
        json_response($updated_booking);
    }

    json_response(['message' => 'Reservation not found'], 404);
}

json_response(['message' => 'Invalid Request Method'], 405);
?>
