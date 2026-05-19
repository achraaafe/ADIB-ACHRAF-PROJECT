const db = require('../database');

class PolicyScheduler {
  constructor(io) {
    this.io = io;
    this.interval = null;
    this.activePolicies = new Map(); // class_id -> policy_id
  }

  start() {
    if (this.interval) {
      console.log('Scheduler already running');
      return;
    }

    console.log('Starting Policy Scheduler...');
    this.checkAndApplyPolicies(); // Run immediately
    
    // Check every minute
    this.interval = setInterval(() => {
      this.checkAndApplyPolicies();
    }, 60000); // 1 minute
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      console.log('Policy Scheduler stopped');
    }
  }

  async checkAndApplyPolicies() {
    try {
      const now = new Date();
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const currentDay = days[now.getDay()];
      const currentTime = now.toTimeString().slice(0, 5); // HH:MM format

      console.log(`Checking policies for ${currentDay} at ${currentTime}`);

      // Get all classes
      const classes = db.classes.getAll();

      for (const classData of classes) {
        // Find matching timetable entry
        const timetables = db.timetables.filter(t => 
          t.class_id === classData.id && 
          t.day_of_week === currentDay &&
          t.start_time <= currentTime &&
          t.end_time > currentTime
        );

        let newPolicyId = null;

        if (timetables.length > 0) {
          // Use timetable policy
          newPolicyId = timetables[0].policy_id;
        } else {
          // Use class default policy
          newPolicyId = classData.policy_id;
        }

        const oldPolicyId = this.activePolicies.get(classData.id);

        // Only notify if policy changed
        if (newPolicyId !== oldPolicyId) {
          console.log(`Class ${classData.name} policy changed: ${oldPolicyId} -> ${newPolicyId}`);
          
          this.activePolicies.set(classData.id, newPolicyId);

          // Notify all connected clients
          this.io.emit('policy-changed', {
            class_id: classData.id,
            class_name: classData.name,
            old_policy_id: oldPolicyId,
            new_policy_id: newPolicyId,
            policy: newPolicyId ? db.policies.find(p => p.id === newPolicyId) : null,
            timestamp: now.toISOString()
          });

          // Log the change
          db.activityLogs.insert({
            class_id: classData.id,
            action: 'policy_changed',
            details: {
              old_policy_id: oldPolicyId,
              new_policy_id: newPolicyId,
              day: currentDay,
              time: currentTime
            },
            created_at: now.toISOString()
          });
        }
      }
    } catch (err) {
      console.error('Error in policy scheduler:', err);
    }
  }

  // Get current active policy for a class
  getActivePolicy(classId) {
    return this.activePolicies.get(classId);
  }

  // Force policy check (useful for testing)
  forceCheck() {
    this.checkAndApplyPolicies();
  }
}

module.exports = PolicyScheduler;
