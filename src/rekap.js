import { getRekapList, getUcapanList } from './api.js';
import { formatDateTime } from './utils.js';

const form = document.getElementById('rekap-form');
const keyInput = document.getElementById('rekap-key');
const statusEl = document.getElementById('rekap-status');
const resultEl = document.getElementById('rekap-result');
const summaryEl = document.getElementById('rekap-summary');
const rekapTbody = document.getElementById('rekap-tbody');
const ucapanTbody = document.getElementById('ucapan-tbody');

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const key = keyInput.value.trim();
  if (!key) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  statusEl.classList.add('hidden');
  resultEl.classList.add('hidden');

  try {
    const rekap = await getRekapList(key);
    if (!rekap.success) {
      statusEl.textContent = rekap.error || 'Gagal memuat rekap';
      statusEl.classList.remove('hidden');
      return;
    }

    renderRekap(rekap.data || []);

    const ucapan = await getUcapanList();
    if (ucapan.success) {
      renderUcapan(ucapan.data || []);
    } else {
      renderUcapan([], 'Gagal memuat ucapan.');
    }

    resultEl.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
  }
});

function renderRekap(list) {
  const counts = { hadir: 0, tidakHadir: 0, belum: 0, totalJiwa: 0 };
  for (const item of list) {
    if (item.rsvp === 'Hadir') {
      counts.hadir += 1;
      counts.totalJiwa += Number(item.jumlah) || 0;
    } else if (item.rsvp === 'Tidak Hadir') {
      counts.tidakHadir += 1;
    } else {
      counts.belum += 1;
    }
  }

  summaryEl.textContent = `Hadir: ${counts.hadir} · Tidak Hadir: ${counts.tidakHadir} · Belum isi: ${counts.belum} · Total jiwa: ${counts.totalJiwa}`;

  rekapTbody.replaceChildren();
  for (const item of list) {
    const tr = document.createElement('tr');
    appendCell(tr, item.nama || '-');
    appendCell(tr, item.rsvp || 'Belum isi');
    appendCell(tr, item.rsvp === 'Tidak Hadir' ? '-' : String(item.jumlah || 0));
    appendCell(tr, item.ucapan || '-');
    rekapTbody.appendChild(tr);
  }
  if (list.length === 0) addEmptyRow(rekapTbody, 4, 'Belum ada data tamu.');
}

function renderUcapan(list, errorMessage) {
  ucapanTbody.replaceChildren();
  if (errorMessage) {
    addEmptyRow(ucapanTbody, 3, errorMessage);
    return;
  }
  for (const item of list) {
    const tr = document.createElement('tr');
    appendCell(tr, item.nama || '-');
    appendCell(tr, item.pesan || '-');
    appendCell(tr, formatDateTime(item.timestamp));
    ucapanTbody.appendChild(tr);
  }
  if (list.length === 0) addEmptyRow(ucapanTbody, 3, 'Belum ada ucapan.');
}

function appendCell(tr, text) {
  const td = document.createElement('td');
  td.textContent = text;
  tr.appendChild(td);
}

function addEmptyRow(tbody, colspan, text) {
  const tr = document.createElement('tr');
  const td = document.createElement('td');
  td.colSpan = colspan;
  td.className = 'empty';
  td.textContent = text;
  tr.appendChild(td);
  tbody.appendChild(tr);
}
