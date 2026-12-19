const REPOSITORY_URL = 'https://h7ang0.github.io/taozi/';
const QNQ_SOURCE_URL = 'https://h7ang0.github.io/taozi/appstore';
const LCSIGN_SOURCE_URL = 'https://h7ang0.github.io/taozi/source.json';
const copyButton = document.querySelector('#copy-source');
const copyQnqButton = document.querySelector('#copy-qnq');
const copyLcsignButton = document.querySelector('#copy-lcsign');
const toast = document.querySelector('#toast');
const systemOverride = document.querySelector('#system-override');
let toastTimer;

export function detectAppleDevice(userAgent, maxTouchPoints = 0) {
  const ua = String(userAgent || '');
  const iPadDesktopMode = /Macintosh/.test(ua) && maxTouchPoints > 1;
  const explicitlyMobile = /iPhone|iPad|iPod/.test(ua);
  if (!explicitlyMobile && !iPadDesktopMode) {
    return { isAppleMobile: false, device: '桌面或其他设备', model: '', major: null, version: null, source: 'none' };
  }

  const device = iPadDesktopMode ? 'iPad' : /iPad/.test(ua) ? 'iPad' : /iPod/.test(ua) ? 'iPod touch' : 'iPhone';
  const hardwareMatch = ua.match(/\((iPhone\d+,\d+|iPad\d+,\d+|iPod\d+,\d+);/);
  const osMatch = ua.match(/CPU (?:iPhone )?OS (\d+)(?:_(\d+))?(?:_(\d+))? like Mac OS X/);
  const safariMatch = ua.match(/Version\/(\d+)(?:\.(\d+))?(?:\.(\d+))?/);
  const isSafari = /Safari\//.test(ua) && !/(CriOS|FxiOS|EdgiOS|OPiOS|Chrome|Chromium|Android)/.test(ua);
  let major = osMatch ? Number(osMatch[1]) : null;
  let version = osMatch ? osMatch.slice(1).filter(Boolean).join('.') : null;
  let source = osMatch ? 'system' : 'unknown';

  // Safari 26+ freezes the CPU OS token, while Version/<major> continues to track releases.
  if (isSafari && safariMatch && (!major || (Number(safariMatch[1]) >= 26 && major < 26))) {
    major = Number(safariMatch[1]);
    version = `${major}.x`;
    source = 'safari';
  }

  return {
    isAppleMobile: true,
    device,
    model: hardwareMatch ? hardwareMatch[1] : device,
    major,
    version,
    source,
    safariVersion: safariMatch ? safariMatch.slice(1).filter(Boolean).join('.') : null
  };
}

const currentDevice = detectAppleDevice(navigator.userAgent, navigator.maxTouchPoints);

function renderDevice(device) {
  const summary = document.querySelector('#device-summary');
  const detail = document.querySelector('#device-detail');
  if (!device.isAppleMobile) {
    summary.textContent = '未识别到 iPhone 或 iPad';
    detail.textContent = '当前显示全部安装包，也可以手动选择系统规则。';
    return;
  }

  const osName = device.device === 'iPad' ? 'iPadOS' : 'iOS';
  summary.textContent = device.version ? `${device.model} · ${osName} ${device.version}` : `${device.model} · 系统版本未知`;
  if (device.source === 'safari') {
    detail.textContent = `Safari ${device.safariVersion} · 系统字段已冻结，已按 Safari 主版本识别。Safari 不提供具体机型。`;
  } else if (device.source === 'system') {
    detail.textContent = '已读取浏览器提供的系统信息。Safari 通常只提供设备类型，不提供具体机型。';
  } else {
    detail.textContent = '无法可靠读取系统版本，请手动选择安装包规则。';
  }
}

function applyPackageRule(rule = systemOverride.value) {
  const major = currentDevice.major;
  const suggestHide = currentDevice.isAppleMobile && major !== null && major >= 17;
  document.querySelectorAll('[data-package-kind]').forEach(row => {
    const isDeb = row.dataset.packageKind === 'deb';
    if (rule === 'legacy') row.hidden = !isDeb;
    else if (rule === 'modern') row.hidden = isDeb;
    else row.hidden = rule === 'auto' && suggestHide && isDeb && row.dataset.environment !== 'roothide';
  });
  const count = document.querySelectorAll('[data-package-kind]:not([hidden])').length;
  document.querySelector('#package-count').textContent = count + (count === 1 ? ' PACKAGE' : ' PACKAGES');
  const tips = {
    legacy: '请按设备实际越狱环境选择安装包。APT 包版本为 1.1.9。',
    modern: '请选择官替或多开，两个安装包均已注入 ThemeDuo 1.1-9。',
    all: '请按安装方式选择。越狱设备请先确认越狱环境。'
  };
  document.querySelector('#package-description').textContent = rule === 'auto' && suggestHide
    ? '当前显示隐根越狱包及两种 IPA。请先确认设备和越狱环境，或切换为显示全部安装包。'
    : (tips[rule] || tips.all);
}

renderDevice(currentDevice);
applyPackageRule('auto');
systemOverride.addEventListener('change', () => applyPackageRule(systemOverride.value));

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('visible');
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2200);
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const input = document.createElement('textarea');
  input.value = text;
  input.setAttribute('readonly', '');
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.appendChild(input);
  input.select();
  const copied = document.execCommand('copy');
  input.remove();
  if (!copied) throw new Error('copy-failed');
}

copyButton.addEventListener('click', async () => {
  try {
    await copyText(REPOSITORY_URL);
    copyButton.textContent = '已复制';
    showToast('源地址已复制，可粘贴到 Sileo');
    window.setTimeout(() => { copyButton.textContent = '复制'; }, 1800);
  } catch {
    showToast('复制失败，请长按源地址手动复制');
  }
});

document.querySelector('#sileo-link').addEventListener('click', () => {
  showToast('正在打开 Sileo…');
});

copyQnqButton.addEventListener('click', async () => {
  try {
    await copyText(QNQ_SOURCE_URL);
    copyQnqButton.textContent = '已复制';
    showToast('全能签软件源地址已复制');
    window.setTimeout(() => { copyQnqButton.textContent = '复制'; }, 1800);
  } catch {
    showToast('复制失败，请长按源地址手动复制');
  }
});

document.querySelector('#qnq-link').addEventListener('click', () => {
  showToast('正在打开全能签…');
});

copyLcsignButton.addEventListener('click', async () => {
  try {
    await copyText(LCSIGN_SOURCE_URL);
    copyLcsignButton.textContent = '已复制';
    showToast('LCSign 软件源地址已复制');
    window.setTimeout(() => { copyLcsignButton.textContent = '复制'; }, 1800);
  } catch {
    showToast('复制失败，请长按源地址手动复制');
  }
});

document.querySelector('#lcsign-link').addEventListener('click', () => {
  showToast('正在打开 LCSign…');
});

function displayDate(date) {
  return String(date || '').replaceAll('-', '.');
}

async function loadReleaseMetadata() {
  try {
    const response = await fetch(new URL('changelog.json', REPOSITORY_URL), { cache: 'no-cache' });
    if (!response.ok) return;
    const data = await response.json();
    if (data.latest) document.querySelector('#latest-version').textContent = data.latest;
    if (data.updated) document.querySelector('#updated-date').textContent = displayDate(data.updated);
  } catch {
    // Keep the version supplied by the static page.
  }
}

async function loadDylib() {
  try {
    const response = await fetch(new URL('dylib/index.json', REPOSITORY_URL), { cache: 'no-cache' });
    if (!response.ok) return;
    const data = await response.json();
    const file = Array.isArray(data.files) ? data.files[0] : null;
    if (!file) return;

    document.querySelector('.file-name').textContent = file.name;
    const metadata = document.querySelector('.file-meta');
    const size = `${Math.round((file.size || 0) / 1024).toLocaleString('en-US')} KB`;
    metadata.textContent = [file.version && 'ThemeDuo ' + file.version, size].filter(Boolean).join(' · ');
    const link = document.querySelector('.dylib-link');
    link.href = new URL(file.path, REPOSITORY_URL).href;
    link.setAttribute('aria-label', `下载 ${file.name}`);
  } catch {
    // The verified static download remains available when remote data is unavailable.
  }
}

loadReleaseMetadata();
loadDylib();
