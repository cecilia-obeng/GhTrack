USE ghtrack_db;
-- 1. BUSINESSES TABLE
CREATE TABLE businesses (
    business_id INT AUTO_INCREMENT PRIMARY KEY,
    business_name VARCHAR(150) NOT NULL,
    business_type VARCHAR(100),
    email VARCHAR(150),
    phone VARCHAR(20),
    address TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- 2. USERS TABLE
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    business_id INT NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('owner', 'admin', 'staff') DEFAULT 'staff',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uq_users_email (email),
    UNIQUE KEY business_id (business_id, email),
    UNIQUE KEY uq_users_business_user (business_id, user_id),

    FOREIGN KEY (business_id)
        REFERENCES businesses(business_id)
        ON DELETE CASCADE
);


-- 3. PRODUCT CATEGORIES TABLE
CREATE TABLE categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    business_id INT NOT NULL,
    category_name VARCHAR(100) NOT NULL,

    UNIQUE (business_id, category_name),
    UNIQUE (category_id, business_id),

    FOREIGN KEY (business_id)
        REFERENCES businesses(business_id)
        ON DELETE CASCADE
);


-- 4. PRODUCTS TABLE
CREATE TABLE products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    business_id INT NOT NULL,
    category_id INT,
    product_name VARCHAR(150) NOT NULL,
    description TEXT,
    cost_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    selling_price DECIMAL(12,2) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    low_stock_threshold INT NOT NULL DEFAULT 5,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_products_cost_price
        CHECK (cost_price >= 0),

    CONSTRAINT chk_products_selling_price
        CHECK (selling_price > 0),

    CONSTRAINT chk_products_quantity
        CHECK (quantity >= 0),

    CONSTRAINT chk_products_low_stock_threshold
        CHECK (low_stock_threshold >= 0),

    UNIQUE (product_id, business_id),

    FOREIGN KEY (business_id)
        REFERENCES businesses(business_id)
        ON DELETE CASCADE,

    FOREIGN KEY (category_id, business_id)
        REFERENCES categories(category_id, business_id)
);


-- 5. SALES TABLE
CREATE TABLE sales (
    sale_id INT AUTO_INCREMENT PRIMARY KEY,
    business_id INT NOT NULL,
    user_id INT NOT NULL,
    total_amount DECIMAL(12,2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (sale_id, business_id),

    CONSTRAINT chk_sales_total_amount
        CHECK (total_amount > 0),

    FOREIGN KEY (business_id)
        REFERENCES businesses(business_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_sales_business_user
        FOREIGN KEY (business_id, user_id)
        REFERENCES users(business_id, user_id)
);


-- 6. SALE ITEMS TABLE
CREATE TABLE sale_items (
    sale_item_id INT AUTO_INCREMENT PRIMARY KEY,
    business_id INT NOT NULL,
    sale_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(12,2) NOT NULL,
    unit_cost DECIMAL(12,2) NOT NULL,

    CONSTRAINT chk_sale_items_quantity
        CHECK (quantity > 0),

    CONSTRAINT chk_sale_items_unit_price
        CHECK (unit_price >= 0),

    CONSTRAINT chk_sale_items_unit_cost
        CHECK (unit_cost >= 0),

    FOREIGN KEY (sale_id, business_id)
        REFERENCES sales(sale_id, business_id),

    FOREIGN KEY (product_id, business_id)
        REFERENCES products(product_id, business_id)
);


-- 7. STOCK MOVEMENTS TABLE
CREATE TABLE stock_movements (
    movement_id INT AUTO_INCREMENT PRIMARY KEY,
    business_id INT NOT NULL,
    product_id INT NOT NULL,
    user_id INT NOT NULL,
    movement_type ENUM(
        'purchase',
        'opening',
        'sale',
        'adjustment',
        'return'
    ) NOT NULL,
    quantity_change INT NOT NULL,

    CONSTRAINT chk_stock_movements_quantity
        CHECK (quantity_change <> 0),

    notes TEXT,
    movement_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (product_id, business_id)
        REFERENCES products(product_id, business_id),

    FOREIGN KEY (business_id)
        REFERENCES businesses(business_id),

    CONSTRAINT fk_stock_movements_business_user
        FOREIGN KEY (business_id, user_id)
        REFERENCES users(business_id, user_id)
);


-- 8. EXPENSES TABLE
CREATE TABLE expenses (
    expense_id INT AUTO_INCREMENT PRIMARY KEY,
    business_id INT NOT NULL,
    user_id INT NOT NULL,
    expense_name VARCHAR(150) NOT NULL,
    description TEXT,
    amount DECIMAL(12,2) NOT NULL,

    CONSTRAINT chk_expenses_amount
        CHECK (amount > 0),

    expense_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (business_id)
        REFERENCES businesses(business_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_expenses_business_user
        FOREIGN KEY (business_id, user_id)
        REFERENCES users(business_id, user_id)
);