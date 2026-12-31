-- Run once against an existing GhTrack database to allow opening stock records.
ALTER TABLE stock_movements
MODIFY movement_type ENUM(
    'purchase',
    'opening',
    'sale',
    'adjustment',
    'return'
) NOT NULL;