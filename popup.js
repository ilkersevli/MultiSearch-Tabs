document.addEventListener('DOMContentLoaded', () => {
  const PLACEHOLDER = '{model}';
  const DEFAULT_GROUPS = [
    ['https://example.com/search?q={model}'],
    [],
    []
  ];

  let siteGroups = [[], [], []];
  let toastTimeout = null;

  const queryInput = document.getElementById('queryInput');
  const pasteBtn = document.getElementById('pasteBtn');
  const settingsBtn = document.getElementById('settingsBtn');
  const settingsPanel = document.getElementById('settingsPanel');
  const newUrlInput = document.getElementById('newUrlInput');
  const groupSelect = document.getElementById('groupSelect');
  const addUrlBtn = document.getElementById('addUrlBtn');
  const urlList = document.getElementById('urlList');
  const exportBtn = document.getElementById('exportBtn');
  const resetBtn = document.getElementById('resetBtn');
  const toastEl = document.getElementById('toast');

  const groupButtons = [
    document.getElementById('group0'),
    document.getElementById('group1'),
    document.getElementById('group2')
  ];
  const allBtn = document.getElementById('allBtn');

  function showToast(message, type = 'info') {
    toastEl.textContent = message;
    toastEl.className = type;
    toastEl.style.display = 'block';

    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.style.display = 'none';
    }, 3000);
  }

  function normalizeGroups(data) {
    if (!Array.isArray(data)) return [[], [], []];
    return [0, 1, 2].map((idx) =>
      Array.isArray(data[idx]) ? data[idx].filter((u) => typeof u === 'string') : []
    );
  }

  function isValidSearchTemplate(rawUrl) {
    if (!rawUrl.includes(PLACEHOLDER)) {
      return { valid: false, reason: `URL içinde ${PLACEHOLDER} ifadesi bulunmalıdır.` };
    }
    try {
      const testUrl = new URL(rawUrl.replaceAll(PLACEHOLDER, 'test'));
      if (testUrl.protocol !== 'http:' && testUrl.protocol !== 'https:') {
        return { valid: false, reason: 'Yalnızca http:// veya https:// adresleri eklenebilir.' };
      }
      return { valid: true };
    } catch {
      return { valid: false, reason: 'Geçerli bir URL formatı girin.' };
    }
  }

  function saveGroups(callback) {
    chrome.storage.local.set({ siteGroups }, () => {
      renderUI();
      if (typeof callback === 'function') callback();
    });
  }

  function renderUI() {
    let total = 0;

    groupButtons.forEach((btn, idx) => {
      const count = siteGroups[idx].length;
      total += count;
      btn.innerHTML = `Grup ${idx + 1} <span class="count-pill">(${count})</span>`;
    });

    allBtn.innerHTML = `Tüm Grupları Aç <span class="count-pill">(${total})</span>`;

    urlList.textContent = '';
    const allItems = [];

    siteGroups.forEach((urls, groupIdx) => {
      urls.forEach((url, urlIdx) => {
        allItems.push({ groupIdx, urlIdx, url });
      });
    });

    if (allItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Henüz kayıtlı URL yok. Yukarıdan yeni bir arama şablonu ekleyin.';
      urlList.appendChild(empty);
      return;
    }

    allItems.forEach(({ groupIdx, urlIdx, url }) => {
      const item = document.createElement('div');
      item.className = 'url-item';

      const meta = document.createElement('div');
      meta.className = 'url-meta';

      const badge = document.createElement('span');
      badge.className = 'group-tag';
      badge.textContent = `G${groupIdx + 1}`;

      const text = document.createElement('span');
      text.className = 'url-text';
      text.textContent = url;
      text.title = url;

      const delBtn = document.createElement('button');
      delBtn.className = 'delete-btn';
      delBtn.type = 'button';
      delBtn.textContent = '✕';
      delBtn.title = 'Sil';
      delBtn.setAttribute('aria-label', `Grup ${groupIdx + 1} içindeki URL'yi sil`);

      delBtn.addEventListener('click', () => {
        siteGroups[groupIdx].splice(urlIdx, 1);
        saveGroups(() => showToast('URL kaldırıldı.', 'success'));
      });

      meta.appendChild(badge);
      meta.appendChild(text);
      item.appendChild(meta);
      item.appendChild(delBtn);
      urlList.appendChild(item);
    });
  }

  function openSearchUrls(urls) {
    const query = queryInput.value.trim();
    if (!query) {
      showToast('Lütfen aranacak bir ifade girin.', 'error');
      queryInput.focus();
      return;
    }

    if (!urls.length) {
      showToast('Seçilen grupta URL bulunmuyor. ⚙️ menüsünden ekleyebilirsiniz.', 'error');
      return;
    }

    const encoded = encodeURIComponent(query);
    let opened = 0;

    urls.forEach((template) => {
      const finalUrl = template.replaceAll(PLACEHOLDER, encoded);
      try {
        const parsed = new URL(finalUrl);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          chrome.tabs.create({ url: parsed.toString(), active: false });
          opened += 1;
        }
      } catch {
        // Geçersiz şablon varsa atla
      }
    });

    if (opened > 0) {
      showToast(`${opened} sekme açıldı.`, 'success');
    } else {
      showToast('Açılabilir geçerli URL bulunamadı.', 'error');
    }
  }

  // İlk yükleme
  chrome.storage.local.get(['siteGroups'], (result) => {
    if (Array.isArray(result.siteGroups)) {
      siteGroups = normalizeGroups(result.siteGroups);
    } else {
      siteGroups = DEFAULT_GROUPS.map((g) => [...g]);
      saveGroups();
      return;
    }
    renderUI();
  });

  // Ayarlar paneli aç/kapat
  settingsBtn.addEventListener('click', () => {
    const willOpen = settingsPanel.style.display !== 'block';
    settingsPanel.style.display = willOpen ? 'block' : 'none';
    settingsBtn.classList.toggle('active', willOpen);
    settingsBtn.setAttribute('aria-expanded', String(willOpen));
    if (willOpen) {
      newUrlInput.focus();
    }
  });

  // Panodan yapıştır
  pasteBtn.addEventListener('click', async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        showToast('Pano boş görünüyor.', 'error');
        return;
      }
      queryInput.value = text.trim();
      queryInput.focus();
      showToast('Panodan yapıştırıldı.', 'success');
    } catch {
      showToast('Panoya erişilemedi. Ctrl+V / Cmd+V kullanabilirsiniz.', 'error');
    }
  });

  // URL ekle
  function handleAddUrl() {
    const rawUrl = newUrlInput.value.trim();
    const groupIdx = Number.parseInt(groupSelect.value, 10);

    if (!rawUrl) {
      showToast('Lütfen bir URL girin.', 'error');
      newUrlInput.focus();
      return;
    }

    const check = isValidSearchTemplate(rawUrl);
    if (!check.valid) {
      showToast(check.reason, 'error');
      return;
    }

    if (siteGroups[groupIdx].includes(rawUrl)) {
      showToast('Bu URL zaten bu grupta kayıtlı.', 'error');
      return;
    }

    siteGroups[groupIdx].push(rawUrl);
    newUrlInput.value = '';
    saveGroups(() => showToast(`Grup ${groupIdx + 1} listesine eklendi.`, 'success'));
  }

  addUrlBtn.addEventListener('click', handleAddUrl);
  newUrlInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddUrl();
    }
  });

  // Arama kısayolu (Enter -> Grup 1)
  queryInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      openSearchUrls(siteGroups[0]);
    }
  });

  // Grup ve Tümü butonları
  groupButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => openSearchUrls(siteGroups[idx]));
  });

  allBtn.addEventListener('click', () => {
    openSearchUrls([...siteGroups[0], ...siteGroups[1], ...siteGroups[2]]);
  });

  // JSON yedek kopyala
  exportBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(siteGroups, null, 2));
      showToast('URL listesi JSON olarak panoya kopyalandı.', 'success');
    } catch {
      showToast('JSON panoya kopyalanamadı.', 'error');
    }
  });

  // Varsayılana sıfırla
  resetBtn.addEventListener('click', () => {
    siteGroups = DEFAULT_GROUPS.map((g) => [...g]);
    saveGroups(() => showToast('Varsayılan yapıya dönüldü.', 'success'));
  });
});