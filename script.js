const scriptURL =
  "https://script.google.com/macros/s/AKfycbyxE8bPt3kOv-jfJJ5OQiPolwG8DzBhP2TyhXUeeAmEZvfM4evBCkXB21gPIBpqEwtD/exec";

const form = document.getElementById("formTransaksi");
const tabelBody = document.querySelector("#tabelData tbody");
const totalPemasukanEl = document.getElementById("totalPemasukan");
const totalPengeluaranEl = document.getElementById("totalPengeluaran");
const saldoEl = document.getElementById("saldo");
const jenisSelect = document.getElementById("jenis");
const kategoriSelect = document.getElementById("kategori");
const pemasukanBulanIniEl = document.getElementById("pemasukanBulanIni");
const pengeluaranBulanIniEl = document.getElementById("pengeluaranBulanIni");
const saldoBulanIniEl = document.getElementById("saldoBulanIni");
const btnExport = document.getElementById("btnExport");
const filterBulan = document.getElementById("filterBulan");
const filterTahun = document.getElementById("filterTahun");

// 📅 Nama Bulan
const bulanNames = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
bulanNames.forEach((nama, i) => {
  const opt = document.createElement("option");
  opt.value = i;
  opt.textContent = nama;
  filterBulan.appendChild(opt);
});

// Variabel global
let transaksiList = [];
let dataKategori = {};
let totalPemasukan = 0;
let totalPengeluaran = 0;

// 🧭 Kategori dinamis
function updateKategori() {
  const jenis = jenisSelect.value;
  const optgroups = kategoriSelect.querySelectorAll("optgroup");
  optgroups.forEach((group) => {
    group.style.display =
      group.label.toLowerCase() === jenis.toLowerCase() ? "block" : "none";
  });
}
jenisSelect.addEventListener("change", updateKategori);
updateKategori();

// ===================== CHART =====================
const pieCtx = document.getElementById("pieChart").getContext("2d");
const barCtx = document.getElementById("barChart").getContext("2d");

let pieChart = new Chart(pieCtx, {
  type: "pie",
  data: {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: [
          "#4CAF50",
          "#FF9800",
          "#2196F3",
          "#F44336",
          "#9C27B0",
          "#00BCD4",
        ],
      },
    ],
  },
});
let barChart = new Chart(barCtx, {
  type: "bar",
  data: {
    labels: [],
    datasets: [{ label: "Nominal", data: [], backgroundColor: "#42a5f5" }],
  },
});

// 🧾 Render tabel
function renderTable() {
  tabelBody.innerHTML = "";
  const bulanDipilih = Number(filterBulan.value);
  const tahunDipilih = Number(filterTahun.value);
  const dataDitampilkan = transaksiList
    .filter((t) => {
      const tgl = new Date(t.tanggal);
      return (
        (isNaN(bulanDipilih) || tgl.getMonth() === bulanDipilih) &&
        (isNaN(tahunDipilih) || tgl.getFullYear() === tahunDipilih)
      );
    })
    .sort((a, b) => new Date(a.tanggal) - new Date(b.tanggal));

  dataDitampilkan.forEach((t) => {
    const row = tabelBody.insertRow();
    row.innerHTML = `
      <td>${t.tanggal}</td>
      <td>${t.jenis}</td>
      <td>${t.kategori}</td>
      <td>Rp ${t.nominal.toLocaleString("id-ID")}</td>
      <td>${t.metode}</td>
      <td>${t.catatan}</td>
    `;
  });
  updateSummaryBulanan();
}

// 🧭 Tahun
function isiDropdownTahun() {
  filterTahun.innerHTML = "";
  const tahunSet = new Set(
    transaksiList.map((t) => new Date(t.tanggal).getFullYear())
  );
  [...tahunSet].sort().forEach((tahun) => {
    const opt = document.createElement("option");
    opt.value = tahun;
    opt.textContent = tahun;
    filterTahun.appendChild(opt);
  });
}
filterBulan.addEventListener("change", renderTable);
filterTahun.addEventListener("change", renderTable);

// 🔁 Update UI
function updateUI() {
  totalPemasukan = 0;
  totalPengeluaran = 0;
  dataKategori = {};
  transaksiList.forEach((t) => {
    if (t.jenis === "pemasukan") totalPemasukan += t.nominal;
    else totalPengeluaran += t.nominal;
    if (!dataKategori[t.kategori]) dataKategori[t.kategori] = 0;
    dataKategori[t.kategori] += t.nominal;
  });

  totalPemasukanEl.textContent = "Rp " + totalPemasukan.toLocaleString("id-ID");
  totalPengeluaranEl.textContent =
    "Rp " + totalPengeluaran.toLocaleString("id-ID");
  saldoEl.textContent =
    "Rp " + (totalPemasukan - totalPengeluaran).toLocaleString("id-ID");

  pieChart.data.labels = Object.keys(dataKategori);
  pieChart.data.datasets[0].data = Object.values(dataKategori);
  pieChart.update();

  barChart.data.labels = Object.keys(dataKategori);
  barChart.data.datasets[0].data = Object.values(dataKategori);
  barChart.update();
}

// 📅 Rangkuman Bulanan
function updateSummaryBulanan() {
  const bulanDipilih = Number(filterBulan.value);
  const tahunDipilih = Number(filterTahun.value);
  let totalPemasukanBulan = 0,
    totalPengeluaranBulan = 0;
  transaksiList.forEach((t) => {
    const tgl = new Date(t.tanggal);
    if (
      (!isNaN(bulanDipilih) ? tgl.getMonth() === bulanDipilih : true) &&
      (!isNaN(tahunDipilih) ? tgl.getFullYear() === tahunDipilih : true)
    ) {
      if (t.jenis === "pemasukan") totalPemasukanBulan += t.nominal;
      else totalPengeluaranBulan += t.nominal;
    }
  });
  pemasukanBulanIniEl.textContent =
    "Rp " + totalPemasukanBulan.toLocaleString("id-ID");
  pengeluaranBulanIniEl.textContent =
    "Rp " + totalPengeluaranBulan.toLocaleString("id-ID");
  saldoBulanIniEl.textContent =
    "Rp " +
    (totalPemasukanBulan - totalPengeluaranBulan).toLocaleString("id-ID");
}

// 💾 Simpan ke Sheet
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const jenis = jenisSelect.value;
  const kategori = kategoriSelect.value;
  const nominal = parseInt(
    document.getElementById("nominal").value.replace(/\./g, "")
  );
  const metode = document.getElementById("metode").value;
  const tanggal = document.getElementById("tanggal").value;
  const catatan = document.getElementById("catatan").value;

  if (!kategori) return alert("Pilih kategori yang sesuai jenis transaksi!");

  const transaksi = { tanggal, jenis, kategori, nominal, metode, catatan };

  fetch(scriptURL, {
    method: "POST",
    mode: "cors",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(transaksi),
  })
    .then((res) => res.text())
    .then(() => {
      alert("✅ Data berhasil disimpan!");
      form.reset();
      updateKategori();
      muatDataDariSheet();
    })
    .catch(() => alert("⚠️ Gagal menyimpan ke Google Sheet!"));
});

// 🔢 Format nominal
document.getElementById("nominal").addEventListener("input", function () {
  let value = this.value.replace(/\D/g, "");
  this.value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
});

// 📤 Ekspor CSV
btnExport.addEventListener("click", () => {
  const bulanDipilih = Number(filterBulan.value);
  const tahunDipilih = Number(filterTahun.value);
  if (isNaN(bulanDipilih) || isNaN(tahunDipilih))
    return alert("Pilih bulan & tahun dulu!");

  const dataFilter = transaksiList.filter((t) => {
    const tgl = new Date(t.tanggal);
    return (
      tgl.getMonth() === bulanDipilih && tgl.getFullYear() === tahunDipilih
    );
  });
  if (!dataFilter.length) return alert("Tidak ada data!");

  const header = [
    "Tanggal",
    "Jenis",
    "Kategori",
    "Nominal",
    "Metode",
    "Catatan",
  ];
  const rows = dataFilter.map((t) => [
    t.tanggal,
    t.jenis,
    t.kategori,
    t.nominal,
    t.metode,
    `"${t.catatan}"`,
  ]);
  const csvContent = [header, ...rows].map((e) => e.join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `laporan-keuangan-${bulanNames[bulanDipilih]}-${tahunDipilih}.csv`;
  a.click();
});

// 🌐 Ambil data dari Google Sheet
async function muatDataDariSheet() {
  try {
    const res = await fetch(scriptURL);
    const data = await res.json();
    transaksiList = data.map((t) => ({
      tanggal: t.tanggal,
      jenis: t.jenis,
      kategori: t.kategori,
      nominal: parseInt(t.nominal),
      metode: t.metode,
      catatan: t.catatan || "",
    }));
    updateUI();
    renderTable();
    isiDropdownTahun();
  } catch (err) {
    console.error("Gagal ambil data:", err);
  }
}

// 🚀 Load awal
muatDataDariSheet();
