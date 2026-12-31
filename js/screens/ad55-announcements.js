/* ============================================================
   EzBookNow Screen AD-55 — System Announcements & Broadcasts (formerly AD-07)
   Integrated SEV1 Emergency Broadcast Control & Announcement Management
   ============================================================ */

const ScreenAD55 = (() => {
  // State for Emergency Announcement Control
  let selectedTemplateKey = 'KBZPAY';
  let customTitleEn = 'KBZPay & WavePay Payment Gateway Scheduled Maintenance';
  let customTitleMm = 'KBZPay နှင့် WavePay ငွေပေးချေမှုစနစ် ခေတ္တထိန်းသိမ်းမှု ပြုလုပ်နေပါသည်';
  let customBodyEn = 'Online payment via KBZPay and WavePay will be temporarily unavailable until 12:00 PM. Please use cash or card on site.';
  let customBodyMm = 'KBZPay နှင့် WavePay တို့ဖြင့် ငွေပေးချေခြင်းကို မွန်းလွဲ ၁၂:၀၀ နာရီအထိ ခေတ္တပိတ်ထားပါသည်။ ကျေးဇူးပြု၍ ဆိုင်တွင် တိုက်ရိုက်ပေးချေပါ။';

  // Template Quick Select Options
  const templates = {
    KBZPAY: {
      titleEn: 'KBZPay & WavePay Payment Gateway Outage',
      titleMm: 'KBZPay နှင့် WavePay ချိတ်ဆက်မှု ခေတ္တပြတ်တောက်နေပါသည်',
      bodyEn: 'Online payment via KBZPay and WavePay is temporarily unavailable. Please refrain from processing digital refunds.',
      bodyMm: 'KBZPay နှင့် WavePay တို့ဖြင့် ငွေပေးချေခြင်း ခေတ္တမရနိုင်သေးပါသဖြင့် ဘွတ်ကင်ပြုလုပ်ရာတွင် သတိပြုပေးပါရန်။'
    },
    MAINTENANCE: {
      titleEn: 'Emergency System Maintenance in Progress',
      titleMm: 'အရေးပေါ် စနစ်ထိန်းသိမ်းမှု ပြုလုပ်နေပါသည်',
      bodyEn: 'EzBookNow is currently undergoing emergency server upgrades. System response time may be slower than usual.',
      bodyMm: 'EzBookNow စနစ်၏ အရေးပေါ် Server မြှင့်တင်မှု ပြုလုပ်နေပါသဖြင့် စနစ်လည်ပတ်မှု ခေတ္တနှောင့်နှေးနိုင်ပါသည်။'
    },
    SMS: {
      titleEn: 'SMS Notification Service Delay',
      titleMm: 'SMS ပေးပို့မှု ခေတ္တနှောင့်နှေးနေပါသည်',
      bodyEn: 'SMS OTP verification delivery is experiencing carrier delays. Please use Email verification fallback.',
      bodyMm: 'SMS မက်ဆေ့ဂျ် ပေးပို့မှု နှောင့်နှေးနေပါသဖြင့် ကျေးဇူးပြု၍ အီးမေးလ် အတည်ပြုခြင်းကို အသုံးပြုပေးပါ။'
    }
  };

  function getActiveEmergency() {
    if (typeof MockData === 'undefined' || !MockData.announcements) return null;
    return MockData.announcements.find(a => a.severity === 'SEV1_CRITICAL' && a.is_published);
  }

  function render() {
    const lang = I18n.getLang();
    const activeEmergency = getActiveEmergency();
    const emergencyOn = Boolean(activeEmergency);

    // 1. SEV1 Emergency Announcement Global Control Panel (Transferred from AD-01)
    const emergencyControlPanelHtml = `
      <div class="card mb-8" style="border-radius:18px; border: 2px solid ${emergencyOn ? '#ef4444' : '#cbd5e1'}; background: ${emergencyOn ? '#fef2f2' : '#ffffff'}; padding:24px; font-family:'Inter', sans-serif; box-shadow:0 8px 24px rgba(0,0,0,0.05); transition:all 0.3s;">
        
        <div style="display:flex; justify-space-between; align-items:center; margin-bottom:16px; flex-wrap:wrap; gap:12px;">
          <div style="display:flex; align-items:center; gap:12px;">
            <div style="width:48px; height:48px; border-radius:12px; background:${emergencyOn ? '#fee2e2' : '#f1f5f9'}; color:${emergencyOn ? '#dc2626' : '#475569'}; display:flex; align-items:center; justify-content:center;">
              ${Components.icon('alert-triangle', 24)}
            </div>
            <div>
              <h3 style="font-size:17px; font-weight:800; color:#0f172a; margin:0; display:flex; align-items:center; gap:10px;">
                ${lang === 'mm' ? 'အရေးပေါ် စနစ်သတင်း အသိပေးချက် (SEV1 Emergency Announcement Control)' : 'SEV1 Global Emergency Announcement Control'}
                <span style="font-size:11px; font-weight:800; padding:3px 10px; border-radius:12px; background:${emergencyOn ? '#ef4444' : '#94a3b8'}; color:white;">
                  ${emergencyOn ? '● LIVE BROADCASTING' : 'OFF'}
                </span>
              </h3>
              <p style="font-size:12.5px; color:#64748b; margin:2px 0 0 0;">
                ${lang === 'mm' ? 'SEV1 စနစ်ပြဿနာများအတွက် U-xx နှင့် S-xx Header များတွင် အနီရောင် Banner ကို ၁ စက္ကန့်အတွင်း လွှင့်တင်ပါမည်' : 'Instantly broadcast red critical emergency alert banners across all U-xx and S-xx headers'}
              </p>
            </div>
          </div>

          <!-- ON/OFF Toggle Switch Button -->
          <div style="display:flex; align-items:center; gap:12px; background:white; padding:8px 16px; border-radius:14px; border:1px solid #cbd5e1; box-shadow:0 2px 8px rgba(0,0,0,0.04);">
            <span style="font-size:13px; font-weight:800; color:${emergencyOn ? '#dc2626' : '#64748b'}; display:inline-flex; align-items:center; gap:6px;">
              ${emergencyOn ? `${Components.icon('alert-triangle', 14)} BANNER ACTIVE (ON)` : '<span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:#94a3b8;"></span> BANNER OFF'}
            </span>
            <label style="position:relative; display:inline-block; width:52px; height:28px; cursor:pointer;">
              <input type="checkbox" id="emergency-toggle-switch" ${emergencyOn ? 'checked' : ''} onchange="ScreenAD55.handleEmergencyToggle(this.checked)" style="opacity:0; width:0; height:0;">
              <span style="position:absolute; cursor:pointer; top:0; left:0; right:0; bottom:0; background-color:${emergencyOn ? '#ef4444' : '#ccc'}; transition:.4s; border-radius:34px;" class="slider">
                <span style="position:absolute; content:''; height:20px; width:20px; left:4px; bottom:4px; background-color:white; transition:.4s; border-radius:50%; transform:${emergencyOn ? 'translateX(24px)' : 'none'};"></span>
              </span>
            </label>
          </div>
        </div>

        <!-- Form controls: Quick Select Template + Text Inputs -->
        <div style="display:grid; grid-template-columns: 1fr 2fr; gap:18px; pt:14px; border-top:1px solid ${emergencyOn ? '#fca5a5' : '#f1f5f9'}; margin-top:14px;" class="form-row-responsive">
          
          <!-- Template Quick Select -->
          <div>
            <label style="font-size:12.5px; font-weight:700; color:#334155; display:flex; align-items:center; gap:4px; margin-bottom:6px;">
              ${Components.icon('zap', 14)} ${lang === 'mm' ? 'ကြိုတင် ရေးသားထားသော စာသားများ (Quick Select Template):' : 'Quick Select Template:'}
            </label>
            ${Components.customSelect({
              id: 'emergency-template-select',
              value: selectedTemplateKey,
              fullWidth: true,
              options: [
                { value: 'KBZPAY', label: 'KBZPay & WavePay Outage' },
                { value: 'MAINTENANCE', label: 'Emergency System Maintenance' },
                { value: 'SMS', label: 'SMS Notification Carrier Delay' }
              ],
              onChange: 'ScreenAD55.applyTemplate(value)'
            })}
            <div style="font-size:11px; color:#64748b; margin-top:6px; line-height:1.4;">
              ${lang === 'mm' ? 'အသုံးများသော စနစ်ပြဿနာများကို ၁ မိနစ်အတွင်း လျှင်မြန်စွာ ရွေးချယ်နိုင်သည်' : 'Pre-written templates reduce broadcast setup time to seconds.'}
            </div>
          </div>

          <!-- Quick Input Textboxes -->
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div>
              <label style="font-size:12px; font-weight:700; color:#334155; display:block; margin-bottom:4px;">
                ${lang === 'mm' ? 'အသိပေးချက် ခေါင်းစဉ် (Title):' : 'Announcement Title (MM / EN):'}
              </label>
              <input type="text" class="form-input" id="emergency-title-input" value="${lang === 'mm' ? customTitleMm : customTitleEn}" 
                     style="font-size:13px; height:38px; border-radius:8px;" 
                     oninput="ScreenAD55.updateCustomTitle(this.value)">
            </div>

            <div>
              <label style="font-size:12px; font-weight:700; color:#334155; display:block; margin-bottom:4px;">
                ${lang === 'mm' ? 'အသိပေးချက် အသေးစိတ် စာသား (Body):' : 'Announcement Body Detail:'}
              </label>
              <input type="text" class="form-input" id="emergency-body-input" value="${lang === 'mm' ? customBodyMm : customBodyEn}" 
                     style="font-size:13px; height:38px; border-radius:8px;" 
                     oninput="ScreenAD55.updateCustomBody(this.value)">
            </div>
          </div>

        </div>

        <!-- Live Broadcast Summary -->
        <div style="margin-top:14px; padding:10px 14px; background:white; border:1px dashed ${emergencyOn ? '#ef4444' : '#cbd5e1'}; border-radius:10px; font-size:12px; color:#475569; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="display:inline-flex; align-items:center; gap:6px;">
            ${Components.icon('info', 13)} <strong>Target Audience:</strong> <code>audience='all'</code> (Users & Shops) | <strong>DB Table:</strong> <code>announcements</code>
          </span>
          <span style="font-weight:700; color:${emergencyOn ? '#dc2626' : '#64748b'};">
            ${emergencyOn ? `Published: ${activeEmergency.published_at.slice(11,19)}` : 'Status: Idle'}
          </span>
        </div>

      </div>
    `;

    // 2. Standard Announcement Creation Form
    const composeForm = `
      <form class="card flex flex-col gap-4 mb-8" style="border-radius:16px;" onsubmit="ScreenAD55.publishAnnouncement(event)">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--color-surface-container); padding-bottom:12px;">
          <h3 class="text-label-md" style="font-weight:700; color:var(--color-primary); margin:0; display:flex; align-items:center; gap:8px;">
            ${Components.icon('bell', 16)} ${I18n.t('create_announcement')}
          </h3>
          <span class="badge badge-info text-xs">Standard Announcement</span>
        </div>
        
        <div class="form-row">
          <div class="form-group mb-0">
            <label class="form-label">Title (EN)</label>
            <input type="text" class="form-input" id="ann-title-en" placeholder="System update details..." required>
          </div>
          <div class="form-group mb-0">
            <label class="form-label">Title (MM)</label>
            <input type="text" class="form-input" id="ann-title-mm" placeholder="စနစ်အသိပေးချက်..." required>
          </div>
        </div>

        <div class="form-group mb-0">
          <label class="form-label">${I18n.t('target_audience')}</label>
          ${Components.customSelect({
            id: 'ann-target',
            value: 'all',
            fullWidth: true,
            options: [
              { value: 'all', label: I18n.t('all_users') },
              { value: 'shops', label: I18n.t('shop_owners') }
            ]
          })}
        </div>

        <div class="form-group mb-0">
          <label class="form-label">Message (EN)</label>
          <textarea class="form-textarea" id="ann-body-en" placeholder="Details..." required></textarea>
        </div>

        <div class="form-group mb-0">
          <label class="form-label">Message (MM)</label>
          <textarea class="form-textarea" id="ann-body-mm" placeholder="အသေးစိတ် စာသား..." required></textarea>
        </div>

        <div class="flex justify-end">
          <button type="submit" class="btn btn-primary font-bold flex items-center gap-1">
            ${Components.icon('plus', 14)} ${I18n.t('create')}
          </button>
        </div>
      </form>
    `;

    // 3. Announcements List Table
    const annList = MockData.announcements || [];
    const rowsHtml = annList.map((ann, idx) => {
      const titleStr = lang === 'mm' ? (ann.title_mm || ann.title) : ann.title;
      const bodyStr = lang === 'mm' ? (ann.body_mm || ann.body) : ann.body;
      const isSev1 = ann.severity === 'SEV1_CRITICAL';

      return `
        <tr style="${isSev1 && ann.is_published ? 'background:#fef2f2;' : ''}">
          <td>
            <div style="font-weight:700; color:var(--color-primary);">${titleStr}</div>
            ${isSev1 ? '<span style="font-size:10px; font-weight:800; padding:2px 6px; border-radius:4px; background:#ef4444; color:white;">SEV1 EMERGENCY</span>' : ''}
          </td>
          <td style="font-size:12px; color:var(--color-on-surface-variant); max-width:320px; line-height:1.4;">${bodyStr}</td>
          <td>
            <span class="badge ${ann.audience === 'all' ? 'badge-primary' : 'badge-secondary'}" style="font-size:11px;">
              ${ann.audience === 'all' ? 'All Users & Shops' : 'Shops Only'}
            </span>
          </td>
          <td><span class="inline-flex items-center gap-1">${Components.icon('calendar', 13)} ${ann.published_at ? ann.published_at.slice(0,10) : (ann.date || '2026-07-20')}</span></td>
          <td>
            <button class="btn btn-ghost btn-sm flex items-center gap-1" style="color:var(--color-error); font-weight:600;" onclick="ScreenAD55.deleteAnnouncement('${ann.id}', ${idx})">
              ${Components.icon('trash-2', 13)} ${I18n.t('delete')}
            </button>
          </td>
        </tr>
      `;
    }).join('');

    const tableHtml = Components.dataTable({
      columns: ['Title', 'Content Preview', 'Audience', 'Posted Date', 'Actions'],
      rows: rowsHtml,
      searchPlaceholder: 'Search announcements...',
      pagination: false
    });

    const content = `
      ${Components.pageHeader('Announcement & Emergency Broadcast Management', 'Publish global news, critical SEV1 emergency alerts, and system notifications.')}
      
      ${emergencyControlPanelHtml}
      ${composeForm}
      
      <div class="card p-0 overflow-hidden" style="border-radius:16px;">
        <h3 class="text-label-md p-4 flex items-center gap-2" style="font-weight:700; border-bottom:1px solid var(--color-surface-container);">
          ${Components.icon('list', 16)} Active & Historical Announcements
        </h3>
        ${tableHtml}
      </div>
    `;

    App.renderAdminPage('admin', I18n.t('sidebar_announcements'), content);
  }

  function handleEmergencyToggle(turnOn) {
    if (turnOn) {
      const newAnnId = 'ann-sev1-' + Date.now();
      const titleEn = customTitleEn || 'KBZPay & WavePay Payment Gateway Scheduled Maintenance';
      const titleMm = customTitleMm || 'KBZPay နှင့် WavePay ငွေပေးချေမှုစနစ် ခေတ္တထိန်းသိမ်းမှု ပြုလုပ်နေပါသည်';
      const bodyEn = customBodyEn || 'Online payment via KBZPay and WavePay will be temporarily unavailable until 12:00 PM.';
      const bodyMm = customBodyMm || 'KBZPay နှင့် WavePay တို့ဖြင့် ငွေပေးချေခြင်းကို မွန်းလွဲ ၁၂:၀၀ နာရီအထိ ခေတ္တပိတ်ထားပါသည်။';

      const newAnn = {
        id: newAnnId,
        type: 'announcement',
        title: titleEn,
        title_mm: titleMm,
        body: bodyEn,
        body_mm: bodyMm,
        audience: 'all',
        is_published: true,
        published_at: new Date().toISOString(),
        severity: 'SEV1_CRITICAL',
        createdAt: new Date().toISOString()
      };

      if (MockData.announcements) {
        MockData.announcements.forEach(a => {
          if (a.severity === 'SEV1_CRITICAL') a.is_published = false;
        });
        MockData.announcements.unshift(newAnn);
      }

      if (MockData.auditLogs) {
        MockData.auditLogs.unshift({
          id: 'log-' + Date.now(),
          operator: 'Ko Aung (System Admin)',
          type: 'EMERGENCY_BROADCAST_ON',
          target: `announcements table (${newAnnId})`,
          details: `Published SEV1 alert to all screens: ${titleEn}`,
          timestamp: new Date().toISOString()
        });
      }

      showToast('warning', 'SEV1 Emergency Broadcast LIVE', 'Emergency banner published to all screens!');
    } else {
      if (MockData.announcements) {
        MockData.announcements.forEach(a => {
          if (a.severity === 'SEV1_CRITICAL') a.is_published = false;
        });
      }

      if (MockData.auditLogs) {
        MockData.auditLogs.unshift({
          id: 'log-' + Date.now(),
          operator: 'Ko Aung (System Admin)',
          type: 'EMERGENCY_BROADCAST_OFF',
          target: 'announcements table',
          details: 'Deactivated SEV1 Emergency Banner broadcast.',
          timestamp: new Date().toISOString()
        });
      }

      showToast('info', 'Emergency Alert Deactivated', 'Global SEV1 announcement turned off.');
    }

    render();
  }

  function applyTemplate(key) {
    selectedTemplateKey = key;
    const t = templates[key];
    if (t) {
      customTitleEn = t.titleEn;
      customTitleMm = t.titleMm;
      customBodyEn = t.bodyEn;
      customBodyMm = t.bodyMm;

      const active = getActiveEmergency();
      if (active) {
        active.title = customTitleEn;
        active.title_mm = customTitleMm;
        active.body = customBodyEn;
        active.body_mm = customBodyMm;
      }
      showToast('info', 'Template Applied', `Template "${key}" loaded into inputs.`);
    }
    render();
  }

  function updateCustomTitle(val) {
    const lang = I18n.getLang();
    if (lang === 'mm') customTitleMm = val; else customTitleEn = val;
    const active = getActiveEmergency();
    if (active) {
      if (lang === 'mm') active.title_mm = val; else active.title = val;
    }
  }

  function updateCustomBody(val) {
    const lang = I18n.getLang();
    if (lang === 'mm') customBodyMm = val; else customBodyEn = val;
    const active = getActiveEmergency();
    if (active) {
      if (lang === 'mm') active.body_mm = val; else active.body = val;
    }
  }

  function publishAnnouncement(e) {
    e.preventDefault();
    const title_en = document.getElementById('ann-title-en').value.trim();
    const title_mm = document.getElementById('ann-title-mm').value.trim();
    const body_en = document.getElementById('ann-body-en').value.trim();
    const body_mm = document.getElementById('ann-body-mm').value.trim();
    const audience = document.getElementById('ann-target').value;

    if (!title_en || !title_mm || !body_en || !body_mm) return;

    const newAnn = {
      id: `ann-${Date.now()}`,
      type: 'announcement',
      title: title_en,
      title_mm,
      body: body_en,
      body_mm,
      audience,
      is_published: true,
      published_at: new Date().toISOString()
    };

    if (MockData.announcements) {
      MockData.announcements.unshift(newAnn);
    }

    showToast('success', 'Published', 'Announcement published successfully.');
    
    document.getElementById('ann-title-en').value = '';
    document.getElementById('ann-title-mm').value = '';
    document.getElementById('ann-body-en').value = '';
    document.getElementById('ann-body-mm').value = '';
    
    render();
  }

  function deleteAnnouncement(annId, idx) {
    if (MockData.announcements) {
      const foundIndex = MockData.announcements.findIndex(a => a.id === annId);
      if (foundIndex !== -1) {
        MockData.announcements.splice(foundIndex, 1);
      } else {
        MockData.announcements.splice(idx, 1);
      }
    }
    showToast('success', 'Deleted', 'Announcement removed.');
    render();
  }

  return { 
    render, 
    handleEmergencyToggle,
    applyTemplate,
    updateCustomTitle,
    updateCustomBody,
    publishAnnouncement, 
    deleteAnnouncement 
  };
})();

window.ScreenAD55 = ScreenAD55;
