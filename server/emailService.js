const nodemailer = require('nodemailer');

// Check if email is configured
const isEmailConfigured = () => {
  return process.env.EMAIL_USER && process.env.EMAIL_PASS && process.env.EMAIL_USER !== 'your-email@gmail.com' && process.env.EMAIL_PASS !== 'your-app-password-here';
};

// Create transporter (only if configured)
let transporter = null;
if (isEmailConfigured()) {
  try {
    transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      tls: {
        rejectUnauthorized: false
      }
    });
    
    // Verify connection
    transporter.verify((error, success) => {
      if (error) {
        console.error('Email transporter verification failed:', error);
      } else {
        console.log('✓ Email server is ready to send emails');
      }
    });
  } catch (error) {
    console.error('Failed to create email transporter:', error);
  }
}

// Send email notification to admin
async function sendAccessRequestEmail(requestData) {
  if (!isEmailConfigured() || !transporter) {
    console.log('Email not configured - skipping email notification');
    return;
  }

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.ADMIN_EMAIL,
    subject: `🔔 New Access Request - ${requestData.website_url}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">🔔 New Access Request</h1>
        </div>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
          <h2 style="color: #333; margin-top: 0;">Request Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">User:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${requestData.username}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Website:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">
                <a href="${requestData.website_url}" style="color: #667eea; text-decoration: none;">${requestData.website_url}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Reason:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${requestData.reason}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Duration:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${requestData.duration} minutes</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Status:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">
                <span style="background: #fff3cd; color: #856404; padding: 5px 10px; border-radius: 5px; font-size: 12px;">PENDING</span>
              </td>
            </tr>
            <tr>
              <td style="padding: 10px; font-weight: bold; color: #666;">Request Time:</td>
              <td style="padding: 10px;">${new Date(requestData.created_at).toLocaleString()}</td>
            </tr>
          </table>
          <div style="margin-top: 30px; text-align: center;">
            <a href="http://localhost:5173/admin" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
              Review Request
            </a>
          </div>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
          <p>EDUNET Network Access Control System</p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('✓ Email notification sent to admin');
  } catch (error) {
    console.error('✗ Error sending email:', error.message);
  }
}

// Send approval workflow notification
async function sendApprovalNotification(workflowData, action) {
  if (!isEmailConfigured() || !transporter) {
    console.log('Email not configured - skipping approval notification');
    return;
  }

  const statusColors = {
    approved: { bg: '#d4edda', text: '#155724' },
    rejected: { bg: '#f8d7da', text: '#721c24' },
    pending: { bg: '#fff3cd', text: '#856404' }
  };

  const colors = statusColors[workflowData.status] || statusColors.pending;

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.ADMIN_EMAIL,
    subject: `📋 Approval ${action.charAt(0).toUpperCase() + action.slice(1)} - ${workflowData.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">📋 Approval ${action.charAt(0).toUpperCase() + action.slice(1)}</h1>
        </div>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
          <h2 style="color: #333; margin-top: 0;">Workflow Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Title:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${workflowData.title}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Requester:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${workflowData.requesterName}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Type:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${workflowData.type}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Priority:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${workflowData.priority}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Status:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">
                <span style="background: ${colors.bg}; color: ${colors.text}; padding: 5px 10px; border-radius: 5px; font-size: 12px;">${workflowData.status.toUpperCase()}</span>
              </td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Description:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${workflowData.description}</td>
            </tr>
            ${workflowData.reason ? `
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Reason:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${workflowData.reason}</td>
            </tr>
            ` : ''}
            <tr>
              <td style="padding: 10px; font-weight: bold; color: #666;">Created:</td>
              <td style="padding: 10px;">${new Date(workflowData.createdAt).toLocaleString()}</td>
            </tr>
          </table>
          <div style="margin-top: 30px; text-align: center;">
            <a href="http://localhost:5173/admin" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
              View Dashboard
            </a>
          </div>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
          <p>EDUNET Network Access Control System</p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✓ Approval ${action} email sent`);
  } catch (error) {
    console.error(`✗ Error sending approval email:`, error.message);
  }
}

// Send critical alert email
async function sendCriticalAlert(alertData) {
  if (!isEmailConfigured() || !transporter) {
    console.log('Email not configured - skipping critical alert');
    return;
  }

  const severityColors = {
    critical: { bg: '#f8d7da', text: '#721c24', icon: '🚨' },
    warning: { bg: '#fff3cd', text: '#856404', icon: '⚠️' },
    info: { bg: '#d1ecf1', text: '#0c5460', icon: 'ℹ️' }
  };

  const colors = severityColors[alertData.severity] || severityColors.info;

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.ADMIN_EMAIL,
    subject: `${colors.icon} ${alertData.severity.toUpperCase()} Alert - ${alertData.category}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, ${alertData.severity === 'critical' ? '#dc3545' : alertData.severity === 'warning' ? '#ffc107' : '#17a2b8'} 0%, ${alertData.severity === 'critical' ? '#c82333' : alertData.severity === 'warning' ? '#e0a800' : '#138496'} 100%); padding: 30px; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">${colors.icon} ${alertData.severity.toUpperCase()} Alert</h1>
        </div>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
          <h2 style="color: #333; margin-top: 0;">Alert Details</h2>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Severity:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">
                <span style="background: ${colors.bg}; color: ${colors.text}; padding: 5px 10px; border-radius: 5px; font-size: 12px;">${alertData.severity.toUpperCase()}</span>
              </td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Category:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${alertData.category}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Action:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${alertData.action}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; font-weight: bold; color: #666;">Details:</td>
              <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">${alertData.details}</td>
            </tr>
            <tr>
              <td style="padding: 10px; font-weight: bold; color: #666;">Timestamp:</td>
              <td style="padding: 10px;">${new Date(alertData.timestamp).toLocaleString()}</td>
            </tr>
          </table>
          <div style="margin-top: 30px; text-align: center;">
            <a href="http://localhost:5173/admin" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">
              View Dashboard
            </a>
          </div>
        </div>
        <div style="text-align: center; margin-top: 20px; color: #999; font-size: 12px;">
          <p>EDUNET Network Access Control System</p>
        </div>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✓ Critical alert email sent`);
  } catch (error) {
    console.error(`✗ Error sending alert email:`, error.message);
  }
}

module.exports = { 
  sendAccessRequestEmail,
  sendApprovalNotification,
  sendCriticalAlert,
  isEmailConfigured
};
