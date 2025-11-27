document.addEventListener('DOMContentLoaded', function () {
  const table = document.getElementById('attendancetable');
  if (!table) return;

  function updateTable() {
    // Data rows start after the two header rows
    for (let r = 2; r < table.rows.length; r++) {
      const row = table.rows[r];

      // Start values: P starts at 6, Pa starts at 0
      let P = 6;
      let Pa = 0;

      // The 12 checkbox cells are columns 2..13 (6 pairs: P, Pa, P, Pa...)
      for (let c = 2; c <= 13; c++) {
        const cell = row.cells[c];
        if (!cell) continue;
        const cb = cell.querySelector('input[type="checkbox"]');
        if (!cb) continue;
        if (cb.checked) {
          // even offset (c-2)%2 === 0 -> P checkbox, odd -> Pa checkbox
          if (((c - 2) % 2) === 0) {
            P -= 1; // decrement P for each checked P box
          } else {
            Pa += 1; // increment Pa for each checked Pa box
          }
        }
      }

      // Write computed values into the Absences (col 14) and Participation (col 15)
      if (row.cells[14]) row.cells[14].textContent = P;
      if (row.cells[15]) row.cells[15].textContent = Pa;

      // Determine row color and base attendance commentary
      let commentary = '';
      let bg = '';
      let fg = '';

      // NOTE: the original spec had some ranges that are impossible for integers
      // (e.g. 3<P<4). Here I interpret them reasonably:
      // - P < 3  -> use #353535 and message provided by you
      // - 3 <= P <= 4 -> use #d9d9d9 and show warning
      // - P > 5 -> use #284b63 and mark excellent
      // - other (P == 5) -> no special color / message
      if (P < 3) {
        bg = '#353535';
        fg = '#ffffff';
        commentary = 'Good attendance';
      } else if (P <= 4) {
        bg = '#d9d9d9';
        fg = '#000000';
        commentary = 'Warning – attendance low';
      } else if (P > 5) {
        bg = '#284b63';
        fg = '#ffffff';
        commentary = 'Excellent attendance';
      } else {
        bg = '';
        fg = '';
        commentary = '';
      }

      // Participation additions (append to commentary)
      // Interpreting ranges so they work with integer Pa:
      // Pa < 3 -> needs to participate more
      // 3 <= Pa <= 5 -> good participation
      // Pa > 5 -> excellent participation
      let partMsg = '';
      if (Pa < 3) {
        partMsg = 'needs to participate more';
      } else if (Pa <= 5) {
        partMsg = 'good participation';
      } else {
        partMsg = 'excellent participation';
      }

      if (partMsg) {
        commentary = commentary ? (commentary + ' — ' + partMsg) : partMsg;
      }

      // Apply styles and commentary cell (col 16)
      row.style.backgroundColor = bg;
      row.style.color = fg;
      if (row.cells[16]) row.cells[16].textContent = commentary;
    }
  }

  // Attach change listeners to all checkboxes so table updates live
  function attachListeners() {
    const checkboxes = table.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(cb => cb.addEventListener('change', updateTable));
  }

  // expose helpers so other parts of the script can reuse them
  window.updateAttendanceTable = updateTable;
  window.attachAttendanceListeners = attachListeners;

  // initial run + attach
  updateTable();
  attachListeners();
});

// Show professor panel when on Professor.html (keep all JS inside script.js)
document.addEventListener('DOMContentLoaded', function () {
  const panel = document.getElementById('professor-panel');
  if (!panel) return;
  // Show the panel by default on this page
  panel.style.display = 'block';
});


// Wait for page to load
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;

  loginForm.addEventListener('submit', function(event) {
        event.preventDefault();
        
        // Clear previous errors
        clearErrors();
        
        // Get form values
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        
        let isValid = true;
        
        // Validate username
        if (username === '') {
            document.getElementById('username-error').textContent = 'Username is required';
            isValid = false;
        }
        
        // Validate password
        if (password === '') {
            document.getElementById('password-error').textContent = 'Password is required';
            isValid = false;
        }
        
        // If valid, show success (in real app, this would send to server)
        if (isValid) {
            document.getElementById('login-success').textContent = 'Login successful!';
            // In real app: window.location.href = 'dashboard.html';
        }
    });
    
    // Clear error messages
    function clearErrors() {
        document.getElementById('username-error').textContent = '';
        document.getElementById('password-error').textContent = '';
        document.getElementById('login-success').textContent = '';
    }
});


// Wait for page to load
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(event) {
            event.preventDefault();
            
            // Clear previous errors
            clearErrors();
            
            // Get form values
            const username = document.getElementById('username').value.trim();
            const password = document.getElementById('password').value.trim();
            
            let isValid = true;
            
            // Validate username
            if (username === '') {
                document.getElementById('username-error').textContent = 'Username is required';
                isValid = false;
            }
            
            // Validate password
            if (password === '') {
                document.getElementById('password-error').textContent = 'Password is required';
                isValid = false;
            }
            
            // If valid, redirect to professor dashboard
            if (isValid) {
                window.location.href = 'homeProf.html';
            }
        });
        
        // Clear error messages
        function clearErrors() {
            document.getElementById('username-error').textContent = '';
            document.getElementById('password-error').textContent = '';
            document.getElementById('login-success').textContent = '';

        }
    }
});
// Consolidated student form validation
document.addEventListener('DOMContentLoaded', function () {
  // helper to find the first element from a list of ids
  function findEl(ids) {
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) return el;
    }
    return null;
  }

  // possible ids for fields (covers common variations)
  const idEl = findEl(['studentid','student-id', 'studentId', 'id', 'sid']);
  const fnameEl = findEl(['first-name', 'firstname', 'firstName', 'fname']);
  const lnameEl = findEl(['last-name', 'lastname', 'lastName', 'lname']);
  const emailEl = findEl(['email', 'student-email', 'studentEmail']);

  // if none of required fields are present, skip wiring validation
  if (!idEl && !fnameEl && !lnameEl && !emailEl) return;

  // find a form that contains one of these inputs, prefer the explicit add form
  let form = document.getElementById('addStudentForm') || document.getElementById('studentForm');
  if (!form) {
    const forms = Array.from(document.forms);
    form = forms.find(f => [idEl, fnameEl, lnameEl, emailEl].some(i => i && f.contains(i)));
  }
  if (!form) return;

  // create or get error display node after an input
  function getErrorNode(inputEl, errorIdSuffix) {
    if (!inputEl) return null;
    const errId = (inputEl.id || inputEl.name || 'input') + '-' + errorIdSuffix;
    let err = document.getElementById(errId);
    if (!err) {
      err = document.createElement('div');
      err.id = errId;
      err.className = 'field-error';
      err.style.color = 'crimson';
      err.style.fontSize = '0.9em';
      err.style.marginTop = '4px';
      inputEl.insertAdjacentElement('afterend', err);
    }
    return err;
  }

  const idErr = getErrorNode(idEl, 'error');
  const fnameErr = getErrorNode(fnameEl, 'error');
  const lnameErr = getErrorNode(lnameEl, 'error');
  const emailErr = getErrorNode(emailEl, 'error');

  // validation regexes
  const idRegex = /^\d{4,10}$/; // 4-10 digits (adjust as needed)
  const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ' \-]{2,}$/u; // allow letters, accents, hyphen, apostrophe
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function clearFieldErrors() {
    [idErr, fnameErr, lnameErr, emailErr].forEach(e => { if (e) e.textContent = ''; });
  }

  form.addEventListener('submit', function (e) {
    clearFieldErrors();
    let valid = true;

    const idVal = idEl ? idEl.value.trim() : '';
    const fVal = fnameEl ? fnameEl.value.trim() : '';
    const lVal = lnameEl ? lnameEl.value.trim() : '';
    const emVal = emailEl ? emailEl.value.trim() : '';

    // Student ID: required + numeric pattern
    if (idEl) {
      if (idVal === '') {
        idErr.textContent = 'Student ID is required';
        valid = false;
      } else if (!idRegex.test(idVal)) {
        idErr.textContent = 'Student ID must be 4–10 digits';
        valid = false;
      }
    }

    // First name
    if (fnameEl) {
      if (fVal === '') {
        fnameErr.textContent = 'First name is required';
        valid = false;
      } else if (!nameRegex.test(fVal)) {
        fnameErr.textContent = 'First name must contain only letters, spaces, hyphens or apostrophes and be at least 2 characters';
        valid = false;
      }
    }

    // Last name
    if (lnameEl) {
      if (lVal === '') {
        lnameErr.textContent = 'Last name is required';
        valid = false;
      } else if (!nameRegex.test(lVal)) {
        lnameErr.textContent = 'Last name must contain only letters, spaces, hyphens or apostrophes and be at least 2 characters';
        valid = false;
      }
    }

    // Email
    if (emailEl) {
      if (emVal === '') {
        emailErr.textContent = 'Email is required';
        valid = false;
      } else if (!emailRegex.test(emVal)) {
        emailErr.textContent = 'Enter a valid email address';
        valid = false;
      }
    }

    if (!valid) {
      e.preventDefault();
      // focus first invalid field
      if (idErr && idErr.textContent) idEl.focus();
      else if (fnameErr && fnameErr.textContent) fnameEl.focus();
      else if (lnameErr && lnameErr.textContent) lnameEl.focus();
      else if (emailErr && emailErr.textContent) emailEl.focus();
      return false;
    }

    // If valid: append student to attendance table (prevent normal submit)
    e.preventDefault();
    const table = document.getElementById('attendancetable');
    if (!table) {
      const success = document.getElementById('addstudent-success');
      if (success) success.textContent = 'Student added, but attendance table not found.';
      return true;
    }

    // Prepare values
    const idFinal = idVal;
    const fFinal = fVal;
    const lFinal = lVal;
    const emFinal = emVal;

    // Create new row at end
    const newRow = table.insertRow(-1);

    // Last Name, First Name
    const cellLast = newRow.insertCell(-1);
    cellLast.textContent = lFinal;
    const cellFirst = newRow.insertCell(-1);
    cellFirst.textContent = fFinal;

    // 12 checkbox cells (6 pairs P, Pa)
    for (let i = 0; i < 12; i++) {
      const c = newRow.insertCell(-1);
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      c.appendChild(cb);
      // attach change listener to update attendance for the whole table
      cb.addEventListener('change', function () {
        if (window.updateAttendanceTable) window.updateAttendanceTable();
      });
    }

    // Absences, Participation, Commentary cells (empty now)
    newRow.insertCell(-1);
    newRow.insertCell(-1);
    newRow.insertCell(-1);

    // store extra info on the row so it's discoverable later (not displayed)
    if (idFinal) newRow.dataset.studentid = idFinal;
    if (emFinal) newRow.dataset.email = emFinal;

    // Recalculate table and show success
    if (window.updateAttendanceTable) window.updateAttendanceTable();
    const success = document.getElementById('addstudent-success');
    if (success) {
      success.textContent = 'Student added to attendance table.';
      setTimeout(() => { success.textContent = ''; }, 3000);
    }

    // clear inputs
    if (idEl) idEl.value = '';
    if (fnameEl) fnameEl.value = '';
    if (lnameEl) lnameEl.value = '';
    if (emailEl) emailEl.value = '';

    return false;
  });
});

// Reports: compute totals and render a simple SVG bar chart
document.addEventListener('DOMContentLoaded', function () {
  function computeReportCounts() {
    const table = document.getElementById('attendancetable');
    if (!table) return null;
    let total = 0, present = 0, participated = 0;
    for (let r = 2; r < table.rows.length; r++) {
      const row = table.rows[r];
      // skip empty rows
      if (!row) continue;
      total += 1;
      let hasPresent = false;
      let hasParticipated = false;
      // checkbox columns 2..13 (P,Pa pairs)
      for (let c = 2; c <= 13; c++) {
        const cell = row.cells[c];
        if (!cell) continue;
        const cb = cell.querySelector('input[type="checkbox"]');
        if (!cb) continue;
        if (cb.checked) {
          if (((c - 2) % 2) === 0) hasPresent = true; else hasParticipated = true;
        }
      }
      if (hasPresent) present += 1;
      if (hasParticipated) participated += 1;
    }
    return { total, present, participated };
  }

  function renderReport(container, counts) {
    container.innerHTML = '';
    if (!counts) {
      container.textContent = 'No attendance table found to generate report.';
      return;
    }

    const { total, present, participated } = counts;

    // Summary numbers
    const summary = document.createElement('div');
    summary.style.marginBottom = '12px';
    summary.innerHTML = `<strong>Totals:</strong> &nbsp; Students: ${total} &nbsp;|&nbsp; Present: ${present} &nbsp;|&nbsp; Participated: ${participated}`;
    container.appendChild(summary);

    // Simple SVG bar chart
    const w = 480, h = 260, padding = 40;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.style.border = '1px solid #ddd';
    svg.style.background = '#fff';

    const values = [total, present, participated];
    const labels = ['Students', 'Present', 'Participated'];
    const colors = ['#6c757d', '#6e0d25', '#6a381f'];
    const maxVal = Math.max(1, ...values);
    const chartHeight = h - padding * 2;
    const barWidth = Math.floor((w - padding * 2) / values.length * 0.6);
    const gap = Math.floor(((w - padding * 2) - barWidth * values.length) / (values.length - 1));

    values.forEach((val, i) => {
      const barH = Math.round((val / maxVal) * chartHeight);
      const x = padding + i * (barWidth + gap);
      const y = h - padding - barH;

      // bar
      const rect = document.createElementNS(svgNS, 'rect');
      rect.setAttribute('x', x);
      rect.setAttribute('y', y);
      rect.setAttribute('width', barWidth);
      rect.setAttribute('height', barH);
      rect.setAttribute('fill', colors[i]);
      svg.appendChild(rect);

      // value label above bar
      const vlabel = document.createElementNS(svgNS, 'text');
      vlabel.setAttribute('x', x + barWidth / 2);
      vlabel.setAttribute('y', y - 6);
      vlabel.setAttribute('text-anchor', 'middle');
      vlabel.setAttribute('font-size', '12');
      vlabel.setAttribute('fill', '#333');
      vlabel.textContent = String(val);
      svg.appendChild(vlabel);

      // x-axis label
      const xlabel = document.createElementNS(svgNS, 'text');
      xlabel.setAttribute('x', x + barWidth / 2);
      xlabel.setAttribute('y', h - padding + 16);
      xlabel.setAttribute('text-anchor', 'middle');
      xlabel.setAttribute('font-size', '12');
      xlabel.setAttribute('fill', '#333');
      xlabel.textContent = labels[i];
      svg.appendChild(xlabel);
    });

    container.appendChild(svg);
  }

  const btns = Array.from(document.querySelectorAll('.report-btn'));
  const showBtn = btns.find(b => b.textContent.trim().toLowerCase() === 'show report') || btns[0];
  const reportContainer = document.getElementById('report-content');
  if (!showBtn || !reportContainer) return;

  showBtn.addEventListener('click', function () {
    const counts = computeReportCounts();
    renderReport(reportContainer, counts);
  });
});

// Row hover highlight using jQuery (loads jQuery if missing)
(function () {
  function initRowHover($) {
    // inject hover style
    const styleId = 'js-row-hover-style';
    if (!document.getElementById(styleId)) {
      const s = document.createElement('style');
      s.id = styleId;
      s.textContent = '.js-row-hover { background-color: #dcab6b !important; cursor: pointer; }\n#attendancetable tr { transition: background-color 400ms ease; }';
      document.head.appendChild(s);
    }

    // delegated handlers so dynamically added rows are covered
    $(document).on('mouseenter', '#attendancetable tr', function () {
      const idx = $(this).index();
      if (idx >= 2) $(this).addClass('js-row-hover');
    });
    $(document).on('mouseleave', '#attendancetable tr', function () {
      const idx = $(this).index();
      if (idx >= 2) $(this).removeClass('js-row-hover');
    });
  }

  if (window.jQuery) {
    initRowHover(window.jQuery);
  } else {
    // load jQuery from CDN and initialize after load
    const script = document.createElement('script');
    script.src = 'https://code.jquery.com/jquery-3.6.0.min.js';
    script.crossOrigin = 'anonymous';
    script.onload = function () { initRowHover(window.jQuery); };
    document.head.appendChild(script);
  }
})();

// Row click: show student's full name and number of absences (uses jQuery)
(function () {
  function initRowClick($) {
    $(document).on('click', '#attendancetable tr', function () {
      const idx = $(this).index();
      if (idx < 2) return; // ignore header rows

      // get cells
      const $tds = $(this).children('td');
      const last = $tds.eq(0).text().trim();
      const first = $tds.eq(1).text().trim();

      // Try to read Absences from the Absences cell (index 14)
      let absences = $tds.eq(14).text().trim();
      if (absences === '') {
        // compute absences similar to updateTable: start at 6 and decrement for each checked P
        let P = 6;
        for (let c = 2; c <= 13; c++) {
          const cb = $tds.eq(c).find('input[type="checkbox"]');
          if (cb.length && cb.prop('checked')) {
            if (((c - 2) % 2) === 0) {
              P -= 1;
            }
          }
        }
        absences = String(P);
      }

      // Show message box with full name and absences
      const fullName = (first + ' ' + last).trim();
      alert(fullName + '\nAbsences: ' + absences);
    });
  }

  if (window.jQuery) {
    initRowClick(window.jQuery);
  } else {
    const script = document.createElement('script');
    script.src = 'https://code.jquery.com/jquery-3.6.0.min.js';
    script.crossOrigin = 'anonymous';
    script.onload = function () { initRowClick(window.jQuery); };
    document.head.appendChild(script);
  }
})();

// Excellent students: find students with fewer than 3 absences and pulse their rows
(function () {
  function initExcellent($) {
    const btn = Array.from(document.querySelectorAll('.report-btn')).find(b => b.textContent.trim().toLowerCase() === 'excellent students');
    if (!btn) return;

    btn.addEventListener('click', function () {
      const $rows = $('#attendancetable tr').slice(2); // data rows
      $rows.each(function () {
        const $row = $(this);

        // compute absences (start 6, decrement for each checked P in columns 2..13)
        let P = 6;
        $row.find('td').each(function (i) {
          // i: 0 -> last name, 1 -> first name, checkboxes start at i=2
          if (i >= 2 && i <= 13) {
            const $cb = $(this).find('input[type="checkbox"]');
            if ($cb.length && $cb.prop('checked')) {
              if (((i - 2) % 2) === 0) P -= 1;
            }
          }
        });

        if (P < 3) {
          // pulse the row color by toggling the highlight color several times
          const highlight = '#dcab6b';
          const original = $row.css('background-color') || '';
          let toggles = 0;
          const maxToggles = 6; // 3 pulses (on/off)
          const intervalMs = 500;
          const iv = setInterval(() => {
            if (toggles % 2 === 0) {
              $row.css('background-color', highlight);
            } else {
              // restore original; if original is 'rgba(0, 0, 0, 0)' or 'transparent', clear it
              if (!original || original === 'rgba(0, 0, 0, 0)' || original === 'transparent') $row.css('background-color', '');
              else $row.css('background-color', original);
            }
            toggles += 1;
            if (toggles > maxToggles) {
              clearInterval(iv);
              // ensure final state is original
              if (!original || original === 'rgba(0, 0, 0, 0)' || original === 'transparent') $row.css('background-color', '');
              else $row.css('background-color', original);
            }
          }, intervalMs);
        }
      });
    });
  }

  if (window.jQuery) initExcellent(window.jQuery);
  else {
    const script = document.createElement('script');
    script.src = 'https://code.jquery.com/jquery-3.6.0.min.js';
    script.crossOrigin = 'anonymous';
    script.onload = function () { initExcellent(window.jQuery); };
    document.head.appendChild(script);
  }
})();