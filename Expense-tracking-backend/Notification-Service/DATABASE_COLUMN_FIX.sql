USE notification_service;

DESCRIBE notifications;

ALTER TABLE notifications
MODIFY COLUMN type VARCHAR(50) NOT NULL;

ALTER TABLE notifications
MODIFY COLUMN priority VARCHAR(20) NOT NULL;

DESCRIBE notifications;

SELECT id, user_id, type, priority, title, created_at
FROM notifications
WHERE LENGTH(type) > 20
   OR type = ''
   OR type IS NULL;

SELECT 'Database column size fix completed successfully!' AS status;
