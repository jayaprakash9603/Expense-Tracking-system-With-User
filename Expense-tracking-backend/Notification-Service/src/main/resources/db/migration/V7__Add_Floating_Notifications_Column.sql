ALTER TABLE notification_preferences
ADD COLUMN floating_notifications BOOLEAN NOT NULL DEFAULT true;

COMMENT ON COLUMN notification_preferences.floating_notifications IS 'Enable/disable floating popup notifications on screen';

CREATE INDEX IF NOT EXISTS idx_notification_preferences_floating
ON notification_preferences(floating_notifications);
