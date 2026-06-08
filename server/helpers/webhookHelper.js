/**
 * Global webhook trigger function
 * Can be called from anywhere in the application to trigger webhooks
 * Note: Automation features have been removed, this function is now a no-op
 * 
 * @param {string} event - Event name (e.g., 'user.created', 'request.approved')
 * @param {object} data - Data to send with the webhook
 */
function triggerWebhook(event, data) {
  if (!event) {
    console.error('❌ triggerWebhook: event is required');
    return;
  }

  // Automation features removed - webhooks are no longer triggered
  console.log(`🔔 Webhook trigger called for event: ${event} (automation disabled)`);
}

module.exports = triggerWebhook;
