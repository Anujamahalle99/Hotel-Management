<?php
// php/api/food.php
require_once __DIR__ . '/../config/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = isset($_GET['id']) ? trim($_GET['id']) : '';

// 1. PUBLIC GET request: retrieve all foods or a single item by id
if ($method === 'GET') {
    $foods = get_collection('food');
    
    if (!empty($id)) {
        foreach ($foods as $item) {
            if ($item['_id'] === $id) {
                json_response($item);
            }
        }
        json_response(['message' => 'Food item not found'], 404);
    }
    
    // Check for category filter
    $category = isset($_GET['category']) ? trim($_GET['category']) : '';
    if (!empty($category)) {
        $filtered = array_filter($foods, function($f) use ($category) {
            return strcasecmp($f['category'], $category) === 0;
        });
        json_response(array_values($filtered));
    }
    
    json_response($foods);
}

// Admin only actions
if (!is_admin()) {
    json_response(['message' => 'Not authorized as admin'], 403);
}

$input = json_decode(file_get_contents('php://input'), true);

if ($method === 'POST') {
    $name = isset($input['name']) ? trim($input['name']) : '';
    $description = isset($input['description']) ? trim($input['description']) : '';
    $price = isset($input['price']) ? floatval($input['price']) : 0;
    $image = isset($input['image']) ? trim($input['image']) : '';
    $category = isset($input['category']) ? trim($input['category']) : '';
    $available = isset($input['available']) ? (bool)$input['available'] : true;

    if (empty($name) || empty($description) || $price <= 0 || empty($image) || empty($category)) {
        json_response(['message' => 'Please provide all required fields'], 400);
    }

    $foods = get_collection('food');
    $new_food = [
        '_id' => generate_id(),
        'name' => $name,
        'description' => $description,
        'price' => $price,
        'image' => $image,
        'category' => $category,
        'available' => $available,
        'createdAt' => date(DATE_ATOM),
        'updatedAt' => date(DATE_ATOM)
    ];

    $foods[] = $new_food;
    save_collection('food', $foods);
    json_response($new_food, 201);
}

if ($method === 'PUT') {
    if (empty($id)) {
        json_response(['message' => 'Food ID is required'], 400);
    }

    $foods = get_collection('food');
    $updated_food = null;

    foreach ($foods as &$item) {
        if ($item['_id'] === $id) {
            if (isset($input['name'])) $item['name'] = trim($input['name']);
            if (isset($input['description'])) $item['description'] = trim($input['description']);
            if (isset($input['price'])) $item['price'] = floatval($input['price']);
            if (isset($input['image'])) $item['image'] = trim($input['image']);
            if (isset($input['category'])) $item['category'] = trim($input['category']);
            if (isset($input['available'])) $item['available'] = (bool)$input['available'];
            
            $item['updatedAt'] = date(DATE_ATOM);
            $updated_food = $item;
            break;
        }
    }

    if ($updated_food) {
        save_collection('food', $foods);
        json_response($updated_food);
    }

    json_response(['message' => 'Food item not found'], 404);
}

if ($method === 'DELETE') {
    if (empty($id)) {
        json_response(['message' => 'Food ID is required'], 400);
    }

    $foods = get_collection('food');
    $initial_count = count($foods);
    $foods = array_filter($foods, function($f) use ($id) {
        return $f['_id'] !== $id;
    });

    if (count($foods) < $initial_count) {
        save_collection('food', $foods);
        json_response(['message' => 'Food item removed successfully']);
    }

    json_response(['message' => 'Food item not found'], 404);
}

json_response(['message' => 'Invalid Request Method'], 405);
?>
