import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  createContext,
  useContext,
} from 'react';
import { createClient } from '@supabase/supabase-js';

// ─────────────────────────────────────────────────────────────────────────────
// 1. KONFIGURASI SUPABASE
// ─────────────────────────────────────────────────────────────────────────────
const SUPABASE_URL      = 'https://fztxnrfifxdmimyvmint.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_cxrF7Ce-JW8L6v19WCyryw_dCjkMz44';
const BUCKET_NAME       = 'DB RESV';
const supabase          = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ─────────────────────────────────────────────────────────────────────────────
// TIPE DATA PMMS 2025
// ─────────────────────────────────────────────────────────────────────────────

type Role = 'all' | 'mekanik' | 'gl' | 'lce';
type TabKey = 'refrensi' | 'ringkasan' | 'checklist' | 'quiz' | 'glossary' | 'sertifikat';

interface QuizItem {
  q: string;
  opts: string[];
  ans: number;
}
interface RingkasanSection {
  heading: string;
  type: 'bullets' | 'pills' | 'flow' | 'kpi' | 'table';
  items?: string[];
  pills?: string[];
  steps?: string[];
  kpis?: { name: string; formula: string }[];
  rows?: string[][];
  headers?: string[];
  note?: string;
}
interface ModuleData {
  id: number;
  title: string;
  sub: string;
  icon: string;
  color: 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'teal' | 'coral';
  roles: Role[];
  ringkasan: RingkasanSection[];
  checklist: string[];
  quiz: QuizItem[];
  glossary: Record<string, string>;
}

// ─────────────────────────────────────────────────────────────────────────────
// DATA RESMI 15 ELEMEN PMMS 2025 (SESUAI DOKUMEN GUIDANCE BOOK)
// ─────────────────────────────────────────────────────────────────────────────

const MODULES: ModuleData[] = [
  {
    id: 1,
    title: 'Maintenance Planning',
    sub: 'Perencanaan bulanan, mingguan & harian serta kolaborasi Plant',
    icon: '📅',
    color: 'blue',
    roles: ['all', 'gl', 'lce'],
    ringkasan: [
      {
        heading: 'Definisi & Scope Perencanaan',
        type: 'bullets',
        items: [
          'Maintenance Planning: Proses pembuatan perencanaan maintenance equipment berdasarkan interval jam operasi (HM) dari manufaktur atau kebijakan internal.',
          'Rentang Perencanaan: Mencakup perencanaan jangka bulanan (monthly), mingguan (weekly), hingga harian (daily).',
          'Aktivitas Utama: Periodic Service (PS), PAP, PPM, PPU, PPA, Midlife, Program Kerja, Overhaul, Periodic Inspection, dan Backlog.',
          'Tujuan Utama: Melakukan pengaturan waktu paling optimum sesuai detail aktivitas agar maintenance dapat terlaksana dengan penggunaan sumber daya se-optimal mungkin.',
          'Hasil Perencanaan: Memastikan proses maintenance terlaksana teratur sesuai schedule, pemanfaatan sumber daya optimal, serta performance unit selalu terpelihara.',
          'Scope Utama Perencanaan: Man Power Planning (Jumlah & Kompetensi), Maintenance Process (Preventive, Corrective, Predictive), Maintenance Activities Planning (Quantity & Leadtime Proses), Infrastructure (Workshop & Facility, Alat Support, Specific Tools), dan Budgeting/Pembiayaan.',
        ],
      },
      {
        heading: 'Time Frame Penyusunan Perencanaan',
        type: 'table',
        headers: ['No', 'Periode', 'Koordinasi Internal', 'Koordinasi External', 'Submit Dept. Terkait'],
        rows: [
          ['1', 'Monthly', 'Max H-7 Akhir bulan berjalan', 'Max H-6 Akhir bulan berjalan', 'Max H-5 Akhir bulan berjalan'],
          ['2', 'Weekly', 'Max H-2 Akhir minggu berjalan', 'Max H-1 Akhir minggu berjalan', 'Max H-1 Akhir minggu berjalan'],
          ['3', 'Daily', 'Max H-2 Pelaksanaan', 'Max H-1 Pelaksanaan', 'Max H-1 Pelaksanaan'],
        ],
        note: 'WCR/LCE wajib menginformasikan schedule maintenance pada H-1 maksimal pukul 16.00 waktu setempat kepada CCR atau MIO.',
      },
      {
        heading: 'Kolaborasi & Pertemuan Rutin (Plant Collaboration)',
        type: 'bullets',
        items: [
          'Pre Work Meeting: Meeting pergantian shift langsung di bays workshop (bukan di ruang meeting). Membahas progress hari itu, job pending shift sebelumnya, dan support yang dibutuhkan. Dihadiri MPETL, GL, LCE, Plant SHE, MTE, MIE.',
          'Man Power Crewing (P5M): Pertemuan di awal shift (durasi 15-30 menit) di workshop untuk pembagian tugas mekanik, helper, welder, serta sharing informasi teknis/non-teknis.',
          'Plant Daily Meeting Collaboration: Koordinasi harian yang me-review aktual kemarin (6 Parameter, kendala, corrective & preventive action), rencana aktivitas hari ini (start time, code number, spare parts SM, special tools, perijinan), serta rencana besok dan 2 hari ke depan.',
          'Weekly Backlog Meeting Plant - SM: Koordinasi seminggu sekali me-review readyness part midlife, program kerja, Overhaul, dan Good Issue Pending (GIP) Part.',
          'Meeting Internal Section: Diadakan setiap 2 minggu sekali untuk me-review KPI, Reliability Dashboard (Pareto, Part Causing Failure, IA, Conmon), People Development, dan pencapaian proker.',
        ],
      },
      {
        heading: 'Pendukung Keberhasilan Perencanaan',
        type: 'bullets',
        items: [
          'Info Unit & HM: Diperoleh secara sistematis dari database SAP (PIC: LCE).',
          'Detail Aktivitas PM: Diperoleh dari database SAP (PIC: LCE) mencakup PS, PAP, PPM, Midlife, Proker.',
          'Info Kondisi Terakhir Unit: Diperoleh dari mekanik Pitstop atau Periodic Inspection (PIC: GL, MPETL).',
          'Info Backlog Terbuka: Berstatus open di database backlog SAP (PIC: GL, LCE).',
          'Ketersediaan Spare Parts: Dipantau melalui SM Dept (PIC: SM).',
          'Ketersediaan Man Power: Berdasarkan roster man power (PIC: GL, MPETL).',
          'Kesiapan Tempat: Informasi kondisi lapangan/workshop (PIC: GL, MPETL).',
          'Kebutuhan Tools: Hasil analisa kebutuhan tools / alat support (PIC: GL, MPETL).',
        ],
      },
    ],
    checklist: [
      'Penyusunan Monthly Plan dikirimkan paling lambat H-5 Akhir Bulan berjalan',
      'Schedule maintenance diinfokan WCR/LCE ke CCR/MIO pada H-1 maksimal pukul 16.00',
      'Pre Work Meeting dilakukan secara langsung di bays workshop setiap pergantian shift',
      'Man Power Crewing (P5M) dilakukan awal shift dengan durasi rata-rata 15-30 menit',
      'Rapat koordinasi harian (Daily Meeting) dihadiri perwakilan Plant, SM, dan Vendor',
      'Weekly Backlog Meeting membahas readyness part, GIP Part, MOM & Follow Up',
      'Meeting Internal Section diadakan setiap 2 minggu sekali untuk review plan seminggu kedepan',
      'Data pendukung keberhasilan perencanaan (SMR, preventif, kondisi unit) sudah dikoordinasikan',
      'Tyre Dept mengirimkan planning rotasi/matching Tyre Weekly ke LCE',
      'Start Time Breakdown dihitung akurat saat unit mulai masuk area workshop atau aman',
    ],
    quiz: [
      {
        q: 'Kapan batas koordinasi internal untuk penyusunan perencanaan bulanan (Monthly Planning)?',
        opts: ['Max H-7 akhir bulan berjalan', 'Max H-5 akhir bulan berjalan', 'Max H-2 pelaksanaan', 'Max H-1 akhir minggu'],
        ans: 0,
      },
      {
        q: 'Kapan batas waktu WCR/LCE menginformasikan schedule maintenance kepada CCR atau MIO?',
        opts: ['H-1 maksimal pukul 12.00', 'H-1 maksimal pukul 16.00', 'Hari H saat shift mulai', 'H-2 sebelum pelaksanaan'],
        ans: 1,
      },
      {
        q: 'Pertemuan koordinasi di awal shift untuk pembagian tugas mekanik dengan durasi 15-30 menit disebut?',
        opts: ['Pre Work Meeting', 'Weekly Backlog Meeting', 'Man Power Crewing (P5M)', 'Plant Daily Meeting'],
        ans: 2,
      },
      {
        q: 'Berdasarkan parameter jam operasi (HM), kategori Based on HM berlaku untuk unit dengan working hours?',
        opts: ['Kurang dari 250 Jam per bulan', 'Lebih dari 250 Jam per bulan', 'Tepat 500 Jam per bulan', 'Lebih dari 500 Jam per bulan'],
        ans: 1,
      },
      {
        q: 'Pertemuan shift yang membahas progress hari itu secara langsung di bays workshop (bukan di ruang meeting) adalah?',
        opts: ['Plant Daily Meeting', 'Pre Work Meeting', 'P5M', 'Meeting Internal Section'],
        ans: 1,
      },
    ],
    glossary: {
      WCR: 'Workshop Control Room — ruang kendali operasional workshop',
      CCR: 'Central Control Room — pusat kendali operasional tambang',
      MIO: 'Mining Optimization — departemen optimasi pertambangan',
      P5M: 'Pertemuan Lima Menit (Man Power Crewing) — koordinasi keselamatan & tugas di awal shift',
      SMR: 'Service Meter Reading — pembaca jam operasi unit',
    },
  },
  {
    id: 2,
    title: 'Maintenance Execution',
    sub: 'Pelaksanaan pemeliharaan, pencucian equipment, dan LOTO',
    icon: '⚙️',
    color: 'green',
    roles: ['all', 'mekanik', 'gl', 'lce'],
    ringkasan: [
      {
        heading: 'Good Maintenance Management & Washing',
        type: 'bullets',
        items: [
          'Good Maintenance Management: Sistem pengelolaan aktivitas pemeliharaan (Preventive, Corrective, Predictive) mencakup Organisasi (visi & tanggung jawab), Sistem pemeliharaan, Target performa (KPI), dan Strategi Plant.',
          'Washing Program (Schedule Washing): Kebersihan equipment adalah dasar repair & maintenance quality. Terbagi 3: sebelum/sesudah maintenance, periodik di lapangan, dan setiap hari bagi unit di area batubara (ROM, PIT, Stockpile).',
          'Tujuan Pencucian: Hindari kerusakan akibat lumpur/debu, tingkatkan ketajaman inspeksi, tingkatkan kenyamanan kerja, dan mencegah unit burn.',
          'Dampak Negatif Unit Kotor: Overheat transmisi karena tanah mengeras di bottom guard transmisi menghambat heat transfer, timbangan load vessel tidak akurat, carrier roller oval (abnormal wear), dan risiko kebakaran area engine akibat debu batubara yang terkena kebocoran fuel system.',
        ],
      },
      {
        heading: 'Prosedur LOTO (Lock Out Tag Out)',
        type: 'flow',
        steps: [
          'Tunjuk Koordinator/Safety Capt',
          'Pastikan fungsi LOTO',
          'LOTO pertama kali',
          'Kunci clipsal atas nama sendiri',
          'Crew mengunci di kotak LOTO',
          'GL memastikan kesesuaian jumlah',
          'Pelepasan mandiri',
        ],
      },
      {
        heading: 'Program Periodic Service (PS) & Toleransi',
        type: 'bullets',
        items: [
          'Aktivitas PM wajib menggunakan check sheet sebagai petunjuk (bukan hafalan). Terbagi atas: PS, Periodic Inspection (Pitstop/Field inspection), Midlife, dan Overhaul.',
          'Pembagian program PS: PS 250HM, PS 500HM (PS 250 + PS 500), PS 750HM (PS 250), PS 1000HM (PS 250 + 500 + 1000), dan PS 2000HM (PS 250 + 500 + 1000 + 2000).',
          'Toleransi Pelaksanaan PS: ±50 HM untuk PS by hour, dan +5 hari dari last day untuk PS by day.',
          'Pencatatan QA: QA1 digunakan saat pre-inspection (sebelum unit dicuci), dan QA7 digunakan saat final check sebelum unit dinyatakan RFU (Ready For Use). Simbol: V (Baik), TEST (Tulis angka), X (Rusak/wajib backlog).',
        ],
      },
      {
        heading: 'Ketentuan Cover PS & Check Sheet',
        type: 'bullets',
        items: [
          'Cover PS: Merupakan rangkuman data pelaksanaan (No MO, HM actual, tanggal, start/finish time, total man power), data lead time, jumlah botol sample PAP, total downtime & manhour, kolom Authorized by LCE, kolom dokumen kontrol (oleh GL), kolom QC, dan isian nama pelaksana.',
          'Check Sheet PS: Terbagi atas check sheet A (PM/MTS), B, C, D (untuk digger), dan E (untuk digger). GL wajib melaksanakan supervisi dan final check sebelum unit dinyatakan RFU.',
        ],
      },
    ],
    checklist: [
      'Pencucian unit di area batubara (ROM, PIT, Stockpile) dilakukan setiap hari',
      'Mekanik memahami critical area pencucian (Grill radiator, air cleaner, kelistrikan, kaca)',
      'Aspek K3LH (JSAO, LOTO, ganjal, lock pin) dipastikan sebelum aktivitas maintenance',
      'Alur pemasangan LOTO dipatuhi dan GL bertindak sebagai koordinator/Safety Capt',
      'Aktivitas pre-inspection (Receiving Inspection) dilakukan menggunakan form QA1 sebelum cuci',
      'Pelaksanaan Periodical Service (PS) dilakukan oleh minimal 2 mekanik PM kompeten',
      'Final check sebelum unit dinyatakan RFU dilakukan oleh GL menggunakan form QA7',
      'Pengecekan PS menggunakan form standard terdokumentasi dengan baik selama 1 tahun',
      'Akurasi pengisian check sheet dilakukan secara bertahap sebelum final check',
      'Deviasi hasil inspeksi dicatat, dievaluasi, dan ditindaklanjuti untuk backlog',
    ],
    quiz: [
      {
        q: 'Unit-unit yang beroperasi khusus di area batubara wajib dilakukan pencucian setiap?',
        opts: ['Seminggu sekali', 'Setiap selesai PS', 'Setiap hari', 'Dua minggu sekali'],
        ans: 2,
      },
      {
        q: 'Apa akibat tidak dilakukannya pencucian jika kotoran mengeras pada bottom guard transmisi?',
        opts: ['Undercarriage menjadi kaku', 'Gejala overheat muncul karena terhambatnya heat transfer', 'Timbangan load vessel menjadi tidak akurat', 'Terjadi kebocoran fuel system di area engine'],
        ans: 1,
      },
      {
        q: 'Siapa yang wajib melaksanakan final check sebelum peralatan dinyatakan Ready For Use (RFU) setelah PS?',
        opts: ['Mekanik senior', 'Plant Admin', 'LCE', 'Group Leader'],
        ans: 3,
      },
      {
        q: 'Berapa batas toleransi pelaksanaan program periodic service (PS) berdasarkan jam operasi (by hour)?',
        opts: ['±25 HM', '±50 HM', '±100 HM', '±10 HM'],
        ans: 1,
      },
      {
        q: 'Apa arti pengisian tanda silang dilingkari "X" pada kolom QA7?',
        opts: ['Komponen dalam kondisi baik/normal', 'Komponen rusak/tidak standard dan harus di-backlog', 'Terdapat kerusakan/tidak standard namun sudah diperbaiki saat PS', 'Komponen tidak ditemukan di unit'],
        ans: 2,
      },
    ],
    glossary: {
      LOTO: 'Lock Out Tag Out — sistem penguncian energi berbahaya sebelum perbaikan',
      RFU: 'Ready For Use — status unit siap dioperasikan',
      QA1: 'Form pre-inspection sebelum pencucian dan pelaksanaan PS',
      QA7: 'Form final check sebelum unit dinyatakan siap digunakan (RFU)',
      BUS: 'Breakdown Unschedule — kerusakan tidak terencana',
    },
  },
  {
    id: 3,
    title: 'Backlog Management',
    sub: 'Pengelolaan temuan komponen rusak dan pekerjaan tertunda',
    icon: '📋',
    color: 'amber',
    roles: ['all', 'mekanik', 'gl', 'lce'],
    ringkasan: [
      {
        heading: 'Definisi & Karakteristik Backlog',
        type: 'bullets',
        items: [
          'Definisi Backlog: Daftar pekerjaan/temuan part yang belum diselesaikan dan menunggu dieksekusi, yang diprediksi rusak dalam waktu dekat, dan direncanakan pada PM berikutnya.',
          'Batasan Backlog: Merupakan temuan part yang TIDAK masuk ke dalam item midlife, overhaul & undercarriage.',
          'Pengecualian Sumber Backlog: Umumnya backlog didapat dari deviasi PS. Backlog tidak didapat dari periodic inspection, kecuali pada unit drilling dan big digger (PC2000-up) yang wajib dicatat setiap daily check.',
          'Ketentuan Unit Khusus: Untuk unit prime mover, trailer, dan LD, temuan backlog dari aktivitas pit stop harus segera dilaksanakan (dieksekusi).',
        ],
      },
      {
        heading: 'Kebijakan Prosedur & Retur Part',
        type: 'bullets',
        items: [
          'Setiap backlog harus dibuatkan dokumen Maintenance Order (MO) di SAP sebagai history kerusakan.',
          'Hanya boleh diinput item spare part (dilarang memasukkan item midlife/overhaul/undercarriage).',
          'Eksekusi backlog hanya boleh dilakukan jika spare part sudah dalam kondisi FULL SUPPLY.',
          'Pemenuhan part backlog maksimal pada PS berikutnya (plan repair date). Jika estimasi pemenuhan melebihi, maka perlu dilakukan reschedule plan atau pembatalan (cancel) ke SM.',
          'Sisa part backlog yang tidak jadi digunakan wajib dibuatkan Berita Acara (BA) dan di-return ke SM dalam tempo H+2 via Credit Return (CR).',
        ],
      },
      {
        heading: 'Tugas PIC Backlog & Daily Backlog Meeting',
        type: 'bullets',
        items: [
          'Mechanic: Mengidentifikasi temuan backlog saat PS and menuliskan rekomendasi part pada form.',
          'Group Leader (GL): Memvalidasi recommended part dan memastikan part backlog terpasang pada plan service berikutnya.',
          'Plant Admin: Menginput backlog di SAP permasing-masing code number unit.',
          'Life Cycle Expert (LCE): Memvalidasi dan merencanakan eksekusi part backlog secara sistematis.',
          'Daily Meeting Backlog: Rapat koordinasi harian untuk me-review backlog temuan kemarin dan merencanakan eksekusi besok.',
        ],
      },
    ],
    checklist: [
      'Mekanik mengidentifikasi temuan backlog saat PS dan menuliskan rekomendasi part',
      'Setiap backlog dibuatkan dokumen Maintenance Order (MO) di SAP',
      'Hanya item spare part yang dimasukkan dalam backlog (bukan midlife/overhaul)',
      'Eksekusi backlog ditunda hingga seluruh spare part dalam kondisi Full Supply',
      'Part backlog yang tidak jadi digunakan dibuatkan Berita Acara (BA) resmi',
      'Pengembalian part sisa ke SM dilakukan dalam tempo H+2 via Credit Return (CR)',
      'Daily Meeting Backlog dijalankan secara rutin setiap hari untuk koordinasi',
      'Backlog unit drilling dan big digger PC2000-up dicatat setiap daily check',
      'Backlog unit prime mover, trailer, dan LD dari pit stop dieksekusi segera',
      'Aktivitas tanpa spare part dimasukkan dalam kategori Schedule Repair',
    ],
    quiz: [
      {
        q: 'Backlog didefinisikan sebagai temuan part yang kemungkinan rusak dalam jangka waktu tertentu, kecuali?',
        opts: ['Suku cadang kelistrikan', 'Item filter dan hose', 'Item midlife, overhaul, dan undercarriage', 'Komponen minor kabin'],
        ans: 2,
      },
      {
        q: 'Kapan backlog untuk unit drilling dan big digger PC2000-up wajib dicatat?',
        opts: ['Setiap kali pelaksanaan PS (250 jam)', 'Setiap hari saat daily check', 'Setiap minggu saat pit stop', 'Setiap sebulan sekali'],
        ans: 1,
      },
      {
        q: 'Berapa batas waktu pengembalian part backlog yang tidak terpakai ke SM?',
        opts: ['Maksimal H+1 setelah pekerjaan selesai', 'Maksimal H+2 setelah pekerjaan selesai', 'Maksimal H+3 setelah pekerjaan selesai', 'Maksimal H+7 setelah pekerjaan selesai'],
        ans: 1,
      },
      {
        q: 'Apa konsekuensi jika estimasi pemenuhan spare part backlog melebihi plan repair date?',
        opts: ['Langsung dieksekusi menggunakan part bekas', 'Reschedule plan eksekusi atau cancel request ke SM', 'Dibiarkan hingga unit mengalami breakdown', 'Diinput ke dalam program kerja tahunan'],
        ans: 1,
      },
      {
        q: 'Pertemuan harian yang diadakan khusus untuk mengoordinasikan dan me-review backlog temuan kemarin disebut?',
        opts: ['Weekly Backlog Meeting', 'Pre Work Meeting', 'P5M', 'Daily Meeting Backlog'],
        ans: 3,
      },
    ],
    glossary: {
      CR: 'Credit Return — transaksi pengembalian material dari lapangan ke gudang SM',
      SM: 'Supply Management — departemen logistik pengelola material & part',
      MO: 'Maintenance Order — perintah kerja perbaikan di sistem SAP',
      APL: 'Application Parts List — daftar standar spare part yang dicanangkan',
    },
  },
  {
    id: 4,
    title: 'Database & Application Mgmt',
    sub: 'Integrasi sistem SAP S/4HANA, aplikasi SIM & JSA',
    icon: '🗄️',
    color: 'teal',
    roles: ['all', 'lce'],
    ringkasan: [
      {
        heading: 'Sistem Terhubung Maintenance Order (MO)',
        type: 'bullets',
        items: [
          'Work management menggunakan SAP S/4HANA (modul PM): maintenance notification & maintenance order.',
          'Settlement Rule: Terbentuk otomatis saat MO release (REL & APPV). Pembebanan cost dialokasikan ke cost centre yang sesuai.',
          'Partner: Menampilkan NRP requestor (approval) & GL (crewing di SIM).',
          'Operations: Berisi langkah pekerjaan, durasi, dan pelaksana.',
          'Material Control: Reservasi material di warehouse sebelum eksekusi.',
          'Permit & JSA: Dokumen JSA wajib diunggah ke dalam MO sebelum MO dapat diubah statusnya menjadi TECO (Technically Complete).',
        ],
      },
      {
        heading: 'Integrasi JSA OMP to SAP',
        type: 'flow',
        steps: [
          'GL upload JSA di OMP',
          'PSC/TSO approve JSA',
          'Trigger upload DMS 1Pama',
          'DMS return MO & URL JSA',
          'Data disimpan table aggregator',
          'Data dikirim ad-hoc ke SAP',
        ],
      },
      {
        heading: 'Kebijakan Pengisian MO & OMP Bigdata',
        type: 'bullets',
        items: [
          'LCE memastikan pembuatan MO schedule di luar service dilakukan H-1 maksimal pukul 13.00 waktu setempat.',
          'Format penulisan deskripsi MO wajib: "Part + Trouble yang terjadi" (Contoh: Brake Retarder Valve Front Leaks).',
          'Assembly harus diisi sesuai nomor katalog (tidak boleh ditulis menggunakan nama material biasa).',
          'Aging MO Technically Complete (TECO) harus diselesaikan maksimal dalam waktu 3 hari setelah pekerjaan selesai.',
          'Pencatatan Technical Feedback & Confirmation: Wajib disubmit di SIM Mobile maksimal 1x24 jam setelah selesai.',
          'OMP Bigdata: Satelit aplikasi pengolahan big data. Change agent bigdata site wajib mengirim report performance mingguan bigdata. Penggunaan akses user Tableau dibatasi maksimal 30 hari.',
        ],
      },
    ],
    checklist: [
      'Pencatatan notification breakdown, jalan, dan infrastruktur sesuai divisi',
      'NRP GL dimasukkan ke dalam partner MO untuk crewing mekanik di SIM Mobile',
      'Settlement Rule dipastikan terbentuk otomatis dengan status REL & APPV',
      'Dokumen JSA diunggah ke dalam MO sebelum diubah statusnya menjadi TECO',
      'Mekanik mengirimkan technical feedback dan confirmation di SIM Mobile dalam 1x24 jam',
      'LCE memastikan pembuatan MO schedule di luar service dilakukan H-1 maksimal pukul 13.00',
      'Format penulisan deskripsi MO diisi sesuai standar (Part + Trouble yang terjadi)',
      'Pengisian nomor assembly dikoordinasikan akurat sesuai katalog (bukan nama material)',
      'Aging MO technically complete (TECO) diselesaikan maksimal dalam 3 hari',
      'Proses integrasi JSA OMP ke SAP dipantau berjalan secara ad-hoc tanpa kendala',
    ],
    quiz: [
      {
        q: 'Status apa yang harus dicapai MO agar Settlement Rule terbentuk otomatis secara sistem?',
        opts: ['PREP', 'REL dan APPV', 'TECO', 'CLSD'],
        ans: 1,
      },
      {
        q: 'Berapa rasio kesetaraan antara notification dengan Garage Entry (GE) untuk perhitungan insentif Mekanik?',
        opts: ['1 notification = 1 GE', '1 notification = 5 GE', '5 notification = 1 GE', 'Tidak ada kesetaraan'],
        ans: 0,
      },
      {
        q: 'Batas waktu pembuatan MO schedule di luar service oleh LCE is?',
        opts: ['H-1 maksimal pukul 08.00', 'H-1 maksimal pukul 13.00', 'H-1 maksimal pukul 16.00', 'Hari H saat pelaksanaan'],
        ans: 1,
      },
      {
        q: 'Dokumen apa yang wajib diunggah (upload) terlebih dahulu sebelum status MO dapat diubah menjadi TECO?',
        opts: ['Form Backlog', 'Cover PS', 'Dokumen JSA', 'MOM Meeting'],
        ans: 2,
      },
      {
        q: 'Berapa batas waktu maksimal mekanik harus mensubmit confirmation & technical feedback ke dalam SIM Mobile?',
        opts: ['Maksimal 1x12 jam', 'Maksimal 1x24 jam', 'Maksimal 1x48 jam', 'Tunggu hingga unit dinyatakan RFU'],
        ans: 1,
      },
    ],
    glossary: {
      TECO: 'Technically Complete — status penyelesaian teknis pekerjaan di SAP',
      GE: 'Garage Entry — satuan entri pekerjaan mekanik di SIM Mobile',
      DMS: 'Document Management System — sistem penyimpanan dokumen digital PAMA',
      JSA: 'Job Safety Analysis — analisa bahaya dan mitigasi risiko keselamatan',
    },
  },
  {
    id: 5,
    title: 'Parts & Component Management',
    sub: 'BOM, component rotable, dan sistem RIM',
    icon: '📦',
    color: 'blue',
    roles: ['all', 'lce'],
    ringkasan: [
      {
        heading: 'Bill of Material (BOM)',
        type: 'bullets',
        items: [
          'Daftar standard item suku cadang yang wajib diganti untuk setiap aktivitas Preventive Maintenance (PS, R&I, Midlife, Overhaul).',
          'Penyusunan BOM merujuk pada dokumen OMM, part book, dan hasil evaluasi improvement.',
          'Setiap penambahan material di luar standard BOM diwajibkan untuk membuat Sub Maintenance Order.',
          'BOM untuk aktivitas PM wajib dilengkapi dengan estimasi amount dan berlaku global di seluruh site.',
        ],
      },
      {
        heading: 'Kebijakan Prosedur & Retur Suku Cadang',
        type: 'bullets',
        items: [
          'BOM PM diinfokan ke SM maksimal 1 bulan sebelum aktivitas dilaksanakan.',
          'Batas waktu pengorderan APL: Maksimal H-3 sebelum Overhaul, dan H-1 sebelum Periodic Service.',
          'Pengiriman part service: Untuk unit lapangan dikirim 1 shift sebelum pelaksanaan; untuk unit workshop dikirim setelah unit masuk workshop.',
          'Sisa part/salah order wajib dikembalikan ke SM via Credit Return (CR) sebelum dokumen MO ditutup.',
        ],
      },
      {
        heading: 'Pengelolaan Component Rotable & RIM',
        type: 'bullets',
        items: [
          'Component rotable siap pakai wajib dikembalikan ke SM melalui sistem RIM (Repairable Item Management).',
          'Kelompok component rotable RIM: hydraulic cylinder, small component, radiator, cylinder head, dan major component.',
          'Standard penyimpanan rotable cylinder: Sudah di-painting, di-block lubangnya, terpasang stand, wrapping, teridentifikasi (labeling), terisi oli, dan disimpan terpisah dari damage core.',
          'Suku cadang genuine KOMATSU dan SCANIA tidak diijinkan disimpan di area plant kecuali berstatus non-RIM.',
          'Waktu pengiriman rotable ke SM maksimal 7 hari setelah unit dinyatakan RFU.',
        ],
      },
      {
        heading: 'Alur Pembuatan APL & Perubahan',
        type: 'bullets',
        items: [
          'Proses pembuatan APL wajib dikoordinasikan via meeting antara mekanik, GL, LCE, dan TE.',
          'Evaluasi historis transaksi dilakukan berdasarkan Pareto problem dan rekomendasi pabrik/improvement TE.',
          'Modifikasi standar APL didaftarkan ke sistem jika diputuskan untuk merubah standar.',
        ],
      },
    ],
    checklist: [
      'BOM untuk program periodic service (PS) disusun dan diinfokan ke SM 1 month sebelum aktivitas',
      'Sisa/double order parts dikembalikan ke SM via Credit Return (CR) sebelum MO ditutup',
      'Pengorderan APL dilakukan maksimal H-3 (Overhaul) dan H-1 (Periodic Service)',
      'Penyimpanan rotable cylinder memenuhi standard (painting, block, stand, wrapping, oli)',
      'Part KOMATSU and SCANIA dipastikan tidak disimpan di area plant kecuali berstatus non-RIM',
      'Component rotable dikembalikan ke SM melalui sistem RIM paling lambat 7 hari setelah RFU',
      'Pembuatan APL dikoordinasikan melalui meeting antara mekanik, GL, LCE & TE',
      'Setiap penambahan diluar standard BOM didaftarkan menggunakan Sub Maintenance Order',
      'Barang berstatus damage core dipisahkan secara fisik dari area component siap pakai',
      'Mekanik memahami alur pembuatan dan modifikasi standard APL berdasarkan Pareto',
    ],
    quiz: [
      {
        q: 'Daftar standar item suku cadang yang wajib diganti dalam aktivitas PM disebut?',
        opts: ['Parts Catalog', 'Bill of Material (BOM)', 'Application Parts List (APL)', 'Credit Return'],
        ans: 1,
      },
      {
        q: 'Kapan batas maksimal waktu pengorderan APL untuk aktivitas periodic service (PS)?',
        opts: ['Maksimal H-3 sebelum pelaksanaan', 'Maksimal H-1 sebelum pelaksanaan', 'Maksimal H-5 sebelum pelaksanaan', 'Hari H pelaksanaan'],
        ans: 1,
      },
      {
        q: 'Berikut adalah kelompok komponen rotable yang dikelola melalui sistem RIM, kecuali?',
        opts: ['Radiator', 'Vessel dan Frame Chassis', 'Cylinder head', 'Hydraulic cylinder'],
        ans: 1,
      },
      {
        q: 'Berapa batas waktu maksimal barang harus dikirim ke SM setelah dinyatakan Ready For Use (RFU) dari Plant?',
        opts: ['Maksimal 3 hari', 'Maksimal 5 hari', 'Maksimal 7 hari', 'Maksimal 14 hari'],
        ans: 2,
      },
      {
        q: 'Apa status yang diakui dalam kategori pengelolaan Repairable Item Management (RIM)?',
        opts: ['New, Repaired, dan Damage', 'New, Scrapped, dan Lost', 'Original, Second, dan Repaired', 'Standard, Under, dan Over'],
        ans: 0,
      },
    ],
    glossary: {
      BOM: 'Bill of Material — daftar material standar untuk kebutuhan maintenance',
      RIM: 'Repairable Item Management — manajemen pengelolaan barang yang dapat diperbaiki',
      APL: 'Application Parts List — daftar alokasi spare part per unit',
      GIP: 'Good Issue Pending — status barang sudah di-issue namun belum terpasang',
    },
  },
  {
    id: 6,
    title: 'Technical Analysis',
    sub: 'Failure analysis, evaluasi performance, dan TAR',
    icon: '🔬',
    color: 'coral',
    roles: ['all', 'lce'],
    ringkasan: [
      {
        heading: '8 Aktivitas Utama MTE',
        type: 'bullets',
        items: [
          'Failure Analysis: Analisa mendalam menggunakan metode 8 langkah failure analysis dengan output TAR.',
          'Performance Analysis: Analisa KPI di bawah target (PA, REDO PS, BS, MTBF) menggunakan Pareto 3 Kedalaman (componen description, symptoms of problem, part causing failure) berwujud Reliability Dashboard.',
          'Equipment Health: Condition monitoring terintegrasi (VHCM, PPM, PPU, IA, Weaping, Wear & Crack).',
          'Operations Health: Monitoring Teknik Operasi (MTO) berupa data Error Fault Code dan VHMS/Komtrax.',
          'FOWAG Management Analysis: Pemantauan konsumsi dan kebersihan fluida (Fuel, Oil, Water, Grease). Standard kebersihan BBM max 16/14/11. Oli baru max 17/15/12. Deviasi wajib di-follow up dengan team FAO.',
          'Prolong Program Analysis: Perpanjangan lifetime komponen mayor berdasarkan historical conmon.',
          'Technical Recommendation: Penerbitan rekomendasi tindak lanjut berupa FUI (Follow Up Instruction) atau Rekomendasi Program.',
          'Technical Information: Sosialisasi Pama Service Bulletin dan Parts Service News (PSN).',
        ],
      },
      {
        heading: 'Kebijakan Penyusunan TAR',
        type: 'bullets',
        items: [
          'TAR dibedakan 2 tipe: TAR FUI (condition monitoring) dan TAR USM (unit stop/breakdown).',
          'Wajib mengikuti kaidah 8 langkah failure analysis materi AFA & RCM rev 5.',
          'Setiap MTE wajib membuat minimal 2 TAR/MTE/bulan dan di-review Mining Equipment TE (TO Head Office) maksimal 2 minggu sejak disubmit ke MAMADATA.',
          'Setiap BUS (Breakdown Unschedule) pada major component wajib dibuatkan TAR.',
        ],
      },
      {
        heading: '8 Langkah Failure Analysis (RCM rev 5)',
        type: 'flow',
        steps: [
          'Nyatakan problem deviasi',
          'Siapkan data & tool',
          'Jabarkan data technical',
          'Susun urutan fakta',
          'Pendekatan teknis',
          'Evidence publikasi',
          'Evidence corrective',
          'Buktikan efektivitas',
        ],
      },
      {
        heading: 'Reliability Dashboard & Proker',
        type: 'bullets',
        items: [
          'Reliability Dashboard: Berisi review mingguan & bulanan (Ach KPI, Big Data/MAMADATA, PICA IA, PICA FUI, Six Sigma, REDO PS, Pareto).',
          'PICA Pareto: Proker perbaikan dibuat sesuai format form PICA, bukan sekedar harian. Proker efektif jika minimal 14 hari problem tidak berulang dengan efektivitas minimal 90%.',
        ],
      },
    ],
    checklist: [
      'MTE membuat minimal 2 Technical Analysis Report (TAR) setiap bulannya',
      'Setiap breakdown unschedule (BUS) pada major component dibuatkan dokumen TAR',
      'Laporan TAR yang telah selesai disusun diunggah (submit) ke dalam aplikasi MAMADATA',
      'Review TAR oleh Mining Equipment Technical Expert diselesaikan maksimal 2 minggu',
      'Penyusunan TAR membedakan tipe problem antara TAR FUI dan TAR USM',
      'Langkah 4 (Urutan Fakta) disusun berurutan dari awal fakta menuju problem akhir',
      'Pendekatan teknis dilakukan untuk mencari akar masalah berdasarkan urutan fakta',
      'Evidence publikasi hasil analisis disosialisasikan kepada mekanik, atasan, dan vendor',
      'Corrective action (PICA) dibuat dengan menyantumkan bukti efektivitas tindakan',
      'Data conmon/historical proker ditarik lengkap sebagai dasar pendukung analisis',
    ],
    quiz: [
      {
        q: 'Berapa jumlah minimal pembuatan TAR yang diwajibkan untuk setiap MTE dalam satu bulan?',
        opts: ['Minimal 1 TAR per bulan', 'Minimal 2 TAR per bulan', 'Minimal 3 TAR per bulan', 'Minimal 5 TAR per bulan'],
        ans: 1,
      },
      {
        q: 'Berapa lama batas waktu maksimal bagi Mining Equipment Technical Expert untuk mereview dokumen TAR?',
        opts: ['Maksimal 1 minggu sejak TAR disubmit', 'Maksimal 2 minggu sejak TAR disubmit', 'Maksimal 1 bulan sejak TAR disubmit', 'Maksimal 3 hari sejak TAR disubmit'],
        ans: 1,
      },
      {
        q: 'TAR yang dibuat khusus untuk menyelesaikan problem kerusakan yang menyebabkan unit mati disebut?',
        opts: ['TAR FUI', 'TAR SCM', 'TAR USM', 'TAR RCM'],
        ans: 2,
      },
      {
        q: 'Berdasarkan materi AFA & RCM rev 5, apa yang mendasari penyusunan urutan fakta di Langkah 4?',
        opts: ['Menuliskan seluruh data sensor dari awal unit dirakit', 'Mengambil data langkah 3 yang mengalami problem saja secara berurutan', 'Menggunakan asumsi teoritis dari shop manual', 'Menyusun daftar kegagalan berdasarkan nilai kerusakan termahal'],
        ans: 1,
      },
      {
        q: 'Laporan tren performa andal mingguan & bulanan yang memuat data KPI, PICA, dan ORA REDO disebut?',
        opts: ['Maintenance History Report', 'Pama Service Bulletin', 'Parts Service News (PSN)', 'Reliability Dashboard (RD)'],
        ans: 3,
      },
    ],
    glossary: {
      TAR: 'Technical Analysis Report — laporan analisis kegagalan teknis',
      MAMADATA: 'Aplikasi penyimpanan data & dokumen teknis Plant Division',
      MTE: 'Maintenance Technical Expert — tenaga ahli analisis teknis di lapangan',
      FUI: 'Follow Up Instruction — dokumen rekomendasi instruksi tindak lanjut',
    },
  },
  {
    id: 7,
    title: 'Performance Measurement',
    sub: 'Formulasi KPI, parameter service, dan PICA harian',
    icon: '📊',
    color: 'blue',
    roles: ['all', 'gl', 'lce'],
    ringkasan: [
      {
        heading: 'KPI Utama Plant Division',
        type: 'kpi',
        kpis: [
          { name: 'PA (Physical Availability)', formula: '(Total Schedule Time − Total R&M Time) / Total Schedule Time × 100%' },
          { name: 'MTBF', formula: 'Total Jam Operasi / Total Frekuensi USM' },
          { name: 'MTBS', formula: 'Total Jam Operasi / Total Frekuensi (SCM + USM)' },
          { name: 'Redo PS', formula: 'Total Re-do Service / Total Service dilaksanakan × 100%' },
          { name: 'BS Ratio', formula: 'Total Jam SCM / Total jam SCM+USM × 100%' },
          { name: 'Aging MO Closing', formula: 'Total MO close maksimal 3 Hari / Total MO Close × 100%' },
        ],
      },
      {
        heading: 'Ketentuan KPI & Six Parameter Service',
        type: 'bullets',
        items: [
          'Redo PS: Breakdown unschedule (BUS) yang muncul kembali dalam waktu maksimal 3 hari setelah unit dinyatakan RFU.',
          'Six Parameter Service mengukur akurasi pelaksanaan periodic service meliputi: akurasi program, akurasi code number, akurasi HM Unit (toleransi ±50 HM), akurasi total lead time (toleransi ±2 jam), akurasi start time (toleransi ±1 jam), dan akurasi HM Unit vs HM SAP (toleransi ±24 jam).',
          'Mechanic Response Time: Rerata waktu mekanik sampai ke lokasi unit breakdown sejak informasi diterima dari CCR.',
        ],
      },
      {
        heading: 'Kebijakan Prosedur Performance',
        type: 'bullets',
        items: [
          'Daily Meeting: Membahas review aktivitas 24 jam sebelumnya dan merencanakan aktivitas 48 jam ke depan.',
          'Weekly KPI Meeting: Membahas KPI, problem 1 minggu sebelumnya, dan rencana perbaikan (PICA).',
          'Seluruh meeting wajib didokumentasikan dalam bentuk MOM, PICA, dan absensi resmi.',
          'Sumber data KPI wajib ditarik dari sistem terintegrasi: EWACS Online, SAP, dan SIM Online.',
        ],
      },
    ],
    checklist: [
      'Data Schedule Time dan R&M Time ditarik secara akurat untuk perhitungan PA',
      'Setiap breakdown dalam 3 hari setelah RFU dicatat sebagai Redo PS',
      'Biaya aktual R&M dipantau secara ketat terhadap budget rencana (COB & COR)',
      'Rapat koordinasi harian (Daily Meeting) membahas pencapaian 24 jam sebelumnya',
      'Weekly KPI meeting diadakan seminggu sekali untuk membahas PICA',
      'Dokumen MOM, PICA, dan daftar absensi lengkap dibuat setelah meeting selesai',
      'Akurasi data HM Unit dicheck berada dalam toleransi ±50 HM saat pelaksanaan PS',
      'Akurasi start time pelaksanaan periodic service dipastikan berada dalam toleransi ±1 jam',
      'Aging MO closing dipantau diselesaikan dalam waktu maksimal 3 hari setelah pekerjaan',
      'Sumber data KPI dipastikan bersumber dari EWACS online, SAP, dan SIM Online',
    ],
    quiz: [
      {
        q: 'Bagaimana formula perhitungan physical availability (PA) yang digunakan di PAMA?',
        opts: [
          '(Total Jam Operasi − Total Jam Standby) / Total Jam Operasi x 100%',
          '(Total Schedule Time − Total R&M Time) / Total Schedule Time x 100%',
          'Total Jam R&M / (Total Jam SCM + Total Jam USM) x 100%',
          'Total Jam Operasi / Total Frekuensi Breakdown x 100%',
        ],
        ans: 1,
      },
      {
        q: 'Redo PS didefinisikan sebagai kerusakan tidak terencana (breakdown) yang muncul dalam waktu?',
        opts: [
          'Maksimal 24 jam setelah unit RFU dari program periodic service',
          'Maksimal 3 hari setelah unit RFU dari program periodic service',
          'Maksimal 7 hari setelah unit RFU dari program periodic service',
          'Maksimal 14 hari setelah unit RFU dari program periodic service',
        ],
        ans: 1,
      },
      {
        q: 'Berapa target batas waktu (aging) MO closing setelah aktivitas selesai dilaksanakan?',
        opts: ['Maksimal 24 jam', 'Maksimal 3 hari', 'Maksimal 7 hari', 'Maksimal 1 bulan'],
        ans: 1,
      },
      {
        q: 'Rasio perbandingan antara biaya actual yang terpakai dengan biaya yang direncanakan disebut?',
        opts: ['Cost of Revenue (COR)', 'Cost per Hours', 'Cost of Budget (COB)', 'BS Ratio'],
        ans: 2,
      },
      {
        q: 'Apa nama aplikasi web pendukung dari Plant Division yang digunakan untuk memantau detail biaya R&M?',
        opts: ['SIM Mobile', 'MAMADATA', 'EWACS Online', 'EWAMAC'],
        ans: 4,
      },
    ],
    glossary: {
      COB: 'Cost of Budget — rasio kesesuaian antara biaya aktual dengan biaya terencana',
      COR: 'Cost of Revenue — rasio perbandingan biaya R&M dengan revenue project',
      SCM: 'Schedule Maintenance — aktivitas perawatan unit yang terencana',
      PICA: 'Problem Identification & Corrective Action — penyelesaian masalah sistematis',
    },
  },
  {
    id: 8,
    title: 'Maintenance Improvement',
    sub: 'Budaya inovasi, metodologi SS, QCC, dan SNI',
    icon: '📈',
    color: 'green',
    roles: ['all', 'lce'],
    ringkasan: [
      {
        heading: 'Kategori Proyek Inovasi',
        type: 'pills',
        pills: [
          'SS (Ide Perbaikan - 11 Langkah)',
          'QCC (Kelompok Se-dept - 8 Langkah)',
          'QCP (Kelompok Lintas dept - 8 Langkah)',
          'BPI & VCI (Sistem Astra - DMAIC)',
          'QCC-DT (Design Thinking - 5 Tahap)',
        ],
      },
      {
        heading: 'Metodologi & Sumber Inovasi',
        type: 'bullets',
        items: [
          'Metodologi QCC-DT (Design Thinking) terdiri atas 5 tahapan: Empati, Rumusan, Ide, Prototipe, Uji.',
          'Behavior Improvement – Sel Nilai Inti (SNI): Program perbaikan perilaku karyawan yang umumnya dilakukan selama 6-9 bulan untuk menjamin peningkatan kinerja berkelanjutan.',
          'Sumber program improvement berasal dari: Core Value, Presiden Message, Plant Policy, Plant Commitment, Activity Plan, KPI, Table of Duty, dan Hasil Audit.',
        ],
      },
      {
        heading: 'Kebijakan Improvement',
        type: 'bullets',
        items: [
          'Hasil inovasi terpilih dijadikan sebagai acuan standard untuk diimplementasikan di seluruh site (Best to Best).',
          'Laporan bulanan (Monthly Report) dikirim paling lambat H+10 akhir bulan berjalan secara konsisten.',
          'Setiap kegagalan pencapaian target wajib dibuatkan rekomendasi PICA.',
          'Inovasi QI didaftarkan ke System New Point, sedangkan inovasi BI didaftarkan ke sistem CDO.',
        ],
      },
    ],
    checklist: [
      'Mekanik mengusulkan ide perbaikan tertulis melalui sistem SS 11 Langkah',
      'Penyusunan proyek QCC berkelompok di departemen diselesaikan dengan 8 Langkah',
      'Proyek BPI dan VCI disusun mengikuti metodologi DMAIC (Define, Measure, dll)',
      'Metode Design Thinking diterapkan melalui 5 tahapan secara berurutan',
      'Program Behavior Improvement (SNI) direncanakan berjalan selama 6-9 bulan',
      'Monthly Report Improvement dikirimkan paling lambat H+10 akhir bulan berjalan',
      'Setiap kegagalan target inovasi dibuatkan dokumen rekomendasi PICA',
      'Table of Duty (OSAP) dikoordinasikan dan direview secara bulanan',
      'Inovasi QI didaftarkan ke System New Point dan BI didaftarkan ke sistem CDO',
      'Hasil inovasi terpilih diimplementasikan sebagai standar Best to Best di seluruh site',
    ],
    quiz: [
      {
        q: 'Berapa jumlah langkah metodologi yang digunakan dalam menyusun laporan Ide Perbaikan (SS)?',
        opts: ['7 Langkah', '8 Langkah', '11 Langkah', '12 Langkah'],
        ans: 2,
      },
      {
        q: 'Metodologi apa yang digunakan dalam penyusunan proyek inovasi BPI dan VCI?',
        opts: ['8 Steps QC (TQM)', 'DMAIC (Define Measure Analyze Improve Control)', 'Design Thinking', 'PROSDEM'],
        ans: 1,
      },
      {
        q: 'Manakah yang merupakan urutan tahapan yang benar dalam metodologi Design Thinking?',
        opts: [
          'Empati, Ide, Rumusan, Prototipe, Uji',
          'Empati, Rumusan, Ide, Prototipe, Uji',
          'Rumusan, Empati, Ide, Prototipe, Uji',
          'Ide, Empati, Rumusan, Prototipe, Uji',
        ],
        ans: 1,
      },
      {
        q: 'Berapa lama durasi pelaksanaan program Behavior Improvement – Sel Nilai Inti (SNI)?',
        opts: ['1-2 bulan', '3-4 bulan', '6-9 bulan', 'Minimal 1 tahun'],
        ans: 2,
      },
      {
        q: 'Sistem pendukung manakah yang digunakan untuk mendaftarkan dan memantau inovasi bidang perilaku (BI)?',
        opts: ['System New Point', 'EWAMAC', 'Sistem CDO', 'MAMADATA'],
        ans: 2,
      },
    ],
    glossary: {
      SS: 'Sumbang Saran (Ide Perbaikan) — usulan inovasi praktis dari karyawan',
      QCC: 'Quality Control Circle — kelompok diskusi perbaikan mutu berkelanjutan',
      DMAIC: 'Define, Measure, Analyze, Improve, Control — metodologi lean six sigma',
      SNI: 'Sel Nilai Inti (Behavior Improvement) — perbaikan perilaku berbudaya keselamatan',
    },
  },
  {
    id: 9,
    title: 'Man Power Management',
    sub: 'Perencanaan kebutuhan, pola roster, dan PMDP',
    icon: '👥',
    color: 'amber',
    roles: ['all', 'gl', 'lce'],
    ringkasan: [
      {
        heading: 'Metode Prediksi & Kebutuhan Man Power',
        type: 'bullets',
        items: [
          'Trend Analysis: Prediksi rekrutmen berdasarkan histori jumlah mekanik di masa lalu.',
          'Ratio Analysis: Prediksi berdasarkan perbandingan faktor tertentu (misal: rasio jam maintenance/pelaksana, perbandingan GL/mekanik).',
          'Faktor penentu MPP di PAMA: Populasi equipment, aktivitas maintenance (leadtime & jumlah), target KPI (PA, BS Ratio), tingkat kehadiran (Effective Days), dan Effective Man Hours.',
        ],
      },
      {
        heading: 'Formulasi Man Need & Pola Roster',
        type: 'bullets',
        items: [
          'Formulasi: Man Need = Total Manhours (Schedule & Unschedule) / Total Available Hours (Mechanic Effective Working Hours).',
          'Total Available Hours dipengaruhi oleh jenis pola roster distrik:',
          'Pola Roster 6:1 Murni (Type A: 59.54%, Type E: 58.00%).',
          'Pola Roster 6:1:5:2 (Type B: 53.91%).',
          'Pola Roster 6:1 (CCOS/BPOP) (Type C: 70.57% — ketersediaan hari tertinggi).',
          'Pola Roster 13:1 (Type D: 63.50%, Type F: 65.16%).',
        ],
      },
      {
        heading: 'Program PMDP & Sertifikasi',
        type: 'bullets',
        items: [
          'ATMP (Annual Training Master Plan): Rencana training tahunan mekanik berdasarkan aktivitas maintenance.',
          'MeCA (Mechanic Competency Assessment): Penilaian kemampuan praktik dengan minimal 2 asessor. Syarat: lulus training terkait dan memiliki bukti pekerjaan (GE) minimal 3 kali.',
          'Sertifikasi Mekanik: Junior Mechanic (G1-G2), Mechanic (G3-G5), Senior Mechanic (G6-G8), Chief Mechanic (G9-G10), dan Technical Expert (G11). Golongan G4 memiliki range poin 370-499.',
          'Welder Kontrak wajib memiliki sertifikasi minimal 3G dari BNSP.',
        ],
      },
    ],
    checklist: [
      'Kebutuhan tenaga kerja (Man Need) dihitung berdasarkan total manhours',
      'Pola roster distrik dipastikan sesuai dengan jenis dan wilayah operasional',
      'Mekanik memenuhi standard minimal 3 kali pekerjaan (GE) sebelum ujian MeCA',
      'Assessment MeCA dilakukan secara adil oleh minimal 2 asessor kompeten',
      'Annual Training Master Plan (ATMP) mekanik disusun berdasarkan program maintenance',
      'Penyusunan IDP bagi Tenaga Ahli diselesaikan di setiap akhir tahun (bulan November)',
      'Sertifikasi kompetensi mekanik dikoordinasikan sesuai kuartal jadwal pelaksanaan',
      'Trainee FGDP disiapkan untuk presentasi akhir minimal 2 bulan sebelum kontrak habis',
      'Mekanik kontrak dipastikan memiliki sertifikat BMC yang valid',
      'Welder kontrak wajib memiliki sertifikat 3G dari BNSP yang teregistrasi',
    ],
    quiz: [
      {
        q: 'Metode prediksi kebutuhan rekrutmen yang merujuk pada histori jumlah mekanik di masa lalu disebut?',
        opts: ['Ratio Analysis', 'Trend Analysis', 'Regression Analysis', 'Eligibility Check'],
        ans: 1,
      },
      {
        q: 'Pola roster man power distrik manakah di bawah ini yang menghasilkan ketersediaan hari kerja paling tinggi (70.57%)?',
        opts: ['Pola Roster 6:1 Murni - Type A', 'Pola Roster 6:1:5:2 - Type B', 'Pola Roster 6:1 (CCOS/BPOP) - Type C', 'Pola Roster 13:1 - Type D'],
        ans: 2,
      },
      {
        q: 'Berapa jumlah minimal pelaksanaan pekerjaan (GE) yang wajib dipenuhi mekanik sebelum mengajukan MeCA?',
        opts: ['Minimal 1 kali', 'Minimal 3 kali', 'Minimal 5 kali', 'Minimal 10 kali'],
        ans: 1,
      },
      {
        q: 'Berapa batas range poin kompetensi yang diklasifikasikan untuk mekanik dengan grade golongan G4?',
        opts: ['0 - 119', '120 - 239', '240 - 369', '370 - 499'],
        ans: 3,
      },
      {
        q: 'Sertifikasi wajib apakah yang harus dimiliki oleh welder kontrak dalam mendukung kualitas fabrikasi?',
        opts: ['Sertifikat BMC', 'Sertifikat 3G dari BNSP', 'Lisensi K3 Listrik', 'KIMPER Power Tools'],
        ans: 1,
      },
    ],
    glossary: {
      MPP: 'Man Power Planning — perencanaan kebutuhan tenaga kerja',
      PMDP: 'PAMA Mechanic Development Program — pengembangan kompetensi mekanik terstruktur',
      MeCA: 'Mechanic Competency Assessment — penilaian kemampuan praktik mekanik',
      BMC: 'Basic Mechanic Course — pelatihan dasar mekanik alat berat',
    },
  },
  {
    id: 10,
    title: 'Maintenance Development',
    sub: 'Evolusi pemeliharaan, pilar RCM, dan TPM',
    icon: '🚀',
    color: 'purple',
    roles: ['all', 'lce'],
    ringkasan: [
      {
        heading: '4 Tahap Evolusi Pemeliharaan (Maintenance Evolution Chart)',
        type: 'bullets',
        items: [
          '1st Generation — Corrective / Unplanned: Perbaiki setelah unit rusak.',
          '2nd Generation — Preventive: Perawatan berkala terjadwal, replace/rebuild sesuai umur standar.',
          '3rd Generation — Predictive: Berbasis kondisi (conmon), deteksi gejala kerusakan, prediksi sisa umur.',
          '4th Generation — Prescriptive: Proaktif, berbasis data, advanced analytics, terintegrasi strategi.',
          'Catatan Penting: Setiap pengembangan konsep pemeliharaan (maintenance concept) harus senantiasa mempertimbangkan aspek COST & BENEFIT-nya.',
        ],
      },
      {
        heading: 'RCM (Reliability Centered Maintenance)',
        type: 'bullets',
        items: [
          'Definisi: Proses menentukan apa yang harus dilakukan untuk menjamin asset fisik memenuhi fungsinya.',
          '7 Pertanyaan RCM: fungsi & standard unjuk kerja, kegagalan fungsi (functional failures), failure mode, failure effects, consequences, proactive task, default actions.',
          'Pilar RCM: FMEA Process, REA Process, RaSM Process, FTA Process, dan RBD Process.',
        ],
      },
      {
        heading: 'Penerapan Total Productive Maintenance (TPM)',
        type: 'pills',
        pills: [
          'The Best SHE (Zero Incident)',
          'Autonomous Maintenance',
          'Planned Maintenance',
          'Focused Improvement',
          'Education & Training',
          'TPM in the Office',
          'Quality Maintenance',
          'Early Equipment Management',
        ],
      },
    ],
    checklist: [
      'Setiap usulan pengembangan maintenance dikaji kelayakannya berdasarkan cost & benefit',
      'Evolusi pemeliharaan diarahkan menuju Prescriptive Maintenance (4th Generation)',
      'Sistem intelligence availability diterapkan untuk meningkatkan ketersediaan peralatan',
      'Pengkajian RCM dijalankan dengan answering secara lengkap 7 pertanyaan RCM',
      'Analisa FMEA Process dilakukan sebagai pilar utama pengkajian RCM',
      'Sistem Autonomous Maintenance (perawatan oleh operator) dikembangkan bertahap',
      'Program The Best SHE Performance diterapkan demi mengejar target Zero Incident',
      'Review PS Check Sheet dilakukan berkala untuk penyesuaian durasi aktual',
      'Otomasi sistem pengisian bahan bakar (pressureless refueling) diterapkan di lapangan',
      'Uji coba (trial) pelaksanaan PS dikoordinasikan ketat untuk unit loading & drilling',
    ],
    quiz: [
      {
        q: 'Fase pemeliharaan proaktif berbasis advanced analytics dan terintegrasi dengan strategi pada bagan evolusi disebut?',
        opts: ['Preventive Maintenance (2nd Gen)', 'Predictive Maintenance (3rd Gen)', 'Prescriptive Maintenance (4th Gen)', 'Corrective Maintenance (1st Gen)'],
        ans: 2,
      },
      {
        q: 'Berapa jumlah pertanyaan mendasar yang harus dijawab di dalam pengkajian RCM?',
        opts: ['3 Pertanyaan', '5 Pertanyaan', '7 Pertanyaan', '10 Pertanyaan'],
        ans: 2,
      },
      {
        q: 'Apa yang harus dipertimbangkan di dalam setiap pengembangan konsep pemeliharaan (maintenance concept)?',
        opts: ['Kecepatan perbaikan semata', 'Hanya kepuasan tim mekanik', 'Cost & Benefit-nya', 'Kemudahan administrasi SAP'],
        ans: 2,
      },
      {
        q: 'Pilar pertama yang dianalisa di dalam diagram pilar RCM Dull?',
        opts: ['FMEA Process', 'REA Process', 'RaSM Process', 'FTA Process'],
        ans: 0,
      },
      {
        q: 'Apa saja pilar "The Best SHE Performance" dalam House of TPM?',
        opts: [
          'Zero Incident, Zero Property Damage, Zero Environment Issue, dan Zero Unit Burn',
          'Zero Injury, Zero Delay, Zero Waste, dan Zero Surcharge',
          'Zero Defect, Zero Accident, Zero GIP, dan Zero Accrued Cost',
          'Zero Overheat, Zero Backlog, Zero REDO, dan Zero LOTO',
        ],
        ans: 0,
      },
    ],
    glossary: {
      RCM: 'Reliability Centered Maintenance — metodologi pemeliharaan berpusat pada keandalan fungsi',
      TPM: 'Total Productive Maintenance — sistem perawatan terpadu melibatkan seluruh karyawan',
      FMEA: 'Failure Mode and Effect Analysis — analisis mode kegagalan dan dampaknya',
      BTW: 'Back To Work — program penyiapan kembali unit yang standby',
    },
  },
  {
    id: 11,
    title: 'Equipment Management',
    sub: 'Siklus hidup unit, disposal, asuransi, dan garansi',
    icon: '🚜',
    color: 'red',
    roles: ['all', 'gl', 'lce'],
    ringkasan: [
      {
        heading: 'Relokasi & Fixed Asset Management',
        type: 'bullets',
        items: [
          'Relokasi Equipment (Inter/Intra Plant): Perpindahan status unit di SAP FAT Asset. Unit tidak boleh memiliki outstanding PR, PO, MO, atau Plan.',
          'Disposal Equipment: Penghapusan alat tidak ekonomis. Aspek penentu: HM, rerata availability 4 bulan terakhir, book value, kondisi fisik (BAUS, ABR, foto), ABR (<70% dari harga baru), dan cost per hour.',
          'Used Equipment Management: Unit disposal diserahkan ke SM untuk dijual as-is, direkondisi lalu dijual, dijual per komponen sebagai scrap (kiloan), atau dihibahkan.',
          'Unit disposal yang disetujui harus dalam kondisi running dan siap mobilisasi (waktu tenggang maksimal 30 hari).',
        ],
      },
      {
        heading: 'Off Hire & Back To Work (BTW)',
        type: 'bullets',
        items: [
          'Off Hire/Standby: Unit dinonaktifkan di SAP karena kebutuhan operasional. Maintenance standby: kebersihan, inspeksi, dan running periodik.',
          'Back To Work (BTW): Peremajaan unit standby berdasarkan block HM agar siap operasi. Kriteria: HM unit, histori komponen, dan backlog.',
          'Biaya BTW yang Dapat Diakui: Sparepart, Consumable (oli, grease, tyre, GET), Jasa bengkel luar, Pembelian komponen paket, Jasa mekanik Non-Pama.',
          'Biaya BTW yang TIDAK Dapat Diakui: Biaya yang muncul setelah dokumen SABTW atau MO BTW closed.',
        ],
      },
      {
        heading: 'Insurance & Warranty Equipment',
        type: 'bullets',
        items: [
          'Klaim Asuransi (LPI & ABR): Diajukan dalam 1x24 jam. Biaya deductible (Own Risk): unit small IDR 25 juta, unit big IDR 35 juta, unit tenggelam 5% ABR, unit drilling 10% ABR, unit burn 25% ABR.',
          'Warranty Claim Proposal: Dibuat di EWAMAC oleh LCE dikirim maksimal 1x24 jam. Dokumen wajib diunggah: Foto EMILADO (4 sisi), TAR, dan Installation Report.',
          'Masa Berlaku Garansi: Major component berlaku 12 bulan basic (full cover), kemudian 30 bulan prorate. Cylinder berlaku 12 bulan basic tanpa prorate.',
        ],
      },
    ],
    checklist: [
      'Outstanding PR, PO, MO dipastikan nihil sebelum mengajukan relokasi equipment',
      'Rencana pembuangan (Disposal Plan) tahun depan dirampungkan pada awal Oktober',
      'Dokumen FAM ditandatangani PEMA Department Head dan SPEX sebelum disetujui Direksi',
      'Unit standby dipelihara rutin (inspeksi, running periodik, kebersihan)',
      'Berita Acara Back To Work (BTW) divalidasi oleh komite penandatangan lengkap',
      'Penyusunan ABR untuk klaim asuransi dilengkapi dengan penawaran (quotation) resmi',
      'Pelaporan awal klaim kecelakaan ke HO dikirimkan maksimal dalam waktu 1x24 jam',
      'Biaya deductible asuransi dialokasikan akurat sesuai kategori unit (small/big)',
      'Dokumen klaim warranty diunggah ke aplikasi EWAMAC maksimal dalam waktu 7 hari',
      'Mekanik disiapkan mendampingi proses survey lapangan oleh pihak asuransi',
    ],
    quiz: [
      {
        q: 'Dokumen transaksi apakah yang tidak boleh ada (outstanding) saat unit akan direlokasi?',
        opts: ['Purchase Requisition saja', 'Maintenance Order saja', 'PR, PO, MO, dan Maintenance Plan', 'Hanya dokumen Berita Acara'],
        ans: 2,
      },
      {
        q: 'Berapa target batas waktu penyelesaian rencana pembuangan (Disposal Plan) tahun berjalan?',
        opts: ['Awal Januari', 'Awal April', 'Awal Juli', 'Awal Oktober'],
        ans: 3,
      },
      {
        q: 'Biaya BTW (Back To Work) manakah di bawah ini yang tidak dapat diakui secara sistem?',
        opts: ['Suku cadang dan komponen baru', 'Jasa mekanik Non-Pama', 'Biaya yang muncul setelah SABTW atau MO BTW closed', 'Consumable goods (oli, grease, tyre)'],
        ans: 2,
      },
      {
        q: 'Berapa nilai biaya deductible (Own Risk) asuransi yang dibebankan untuk unit kategori besar (big)?',
        opts: ['IDR 10.000.000', 'IDR 25.000.000', 'IDR 35.000.000', 'IDR 50.000.000'],
        ans: 2,
      },
      {
        q: 'Apa saja dokumen wajib yang harus diunggah by LCE ke aplikasi EWAMAC untuk klaim warranty?',
        opts: [
          'Form QA1, QA7, dan Cover PS',
          'Foto EMILADO (4 sisi), TAR, dan Installation Report',
          'Berita Acara, ABR, dan LPI',
          'MOM, JSA, dan Roster Kerja'],
        ans: 1,
      },
    ],
    glossary: {
      FAM: 'Fixed Asset Management — modul pengajuan aset tetap di sistem SAP',
      BTW: 'Back To Work — program pengkondisian kembali unit standby menjadi siap operasi',
      ABR: 'Analisa Biaya Repair — laporan taksiran biaya perbaikan unit yang mengalami insiden',
      BAUS: 'Berita Acara Usulan Scrap — dokumen resmi pengajuan penghapusan unit',
    },
  },
  {
    id: 12,
    title: 'Support Management',
    sub: 'Instalasi workshop, alat ukur, kalibrasi, dan Tool Room',
    icon: '🏭',
    color: 'coral',
    roles: ['all', 'lce'],
    ringkasan: [
      {
        heading: 'Instalasi Workshop & Fabrikasi',
        type: 'bullets',
        items: [
          'Spesifikasi workshop building & facilities harus disesuaikan dengan populasi, spesifikasi, dan aktivitas maintenance.',
          'Standard Instalasi Workshop: Instalasi Air System, Instalasi Oil System, Instalasi Elektrik, dan Instalasi Plumbing & Kebutuhan Air.',
          'Standard Instalasi Fabrikasi: Welding equipment (SMAW, FCAW, OAW), Air system, Dewatering (Mud Trap, Hose, Rail), Tangga, Lifting (Overhead Crane/OHC, Chain Block), dan Support (welding screen, trolly, stand).',
          'Kerapihan & kebersihan workshop dicerminkan sebelum, selama, dan setelah aktivitas maintenance (Konsep 5S).',
        ],
      },
      {
        heading: 'Kategori Alat Kerja (Tools Management)',
        type: 'pills',
        pills: [
          'Common Tools',
          'Measuring Tools',
          'Diagnostic Tools',
          'Special Tools',
          'Power Tools (Wajib KIMPER)',
          'Calibration Tools',
          'Lifting Tools (Overhead Crane)',
        ],
      },
      {
        heading: 'Prosedur Tool Room & Kalibrasi',
        type: 'bullets',
        items: [
          'Pembelian tools baru masuk kategori investasi asset & harus ter-register dengan baik di SAP.',
          'Penggantian tools rusak/hilang wajib melampirkan berita acara kerusakan untuk diganti.',
          'Jadwal Kalibrasi Alat Ukur: Master Gauge Achcroft, Manual Torque Wrench, Power Torque Wrench, dan Auto Inflator wajib dikalibrasi berkala setiap 6 bulan sekali.',
          'Sistem peminjaman menggunakan barcode (scan ID & kode tools) terintegrasi dengan Software Tools.',
          'Audit berkala Tools Room dilakukan setiap 1 bulan sekali oleh LCE dan Tool Keeper; audit Toolbox setiap 3 bulan sekali.',
        ],
      },
    ],
    checklist: [
      'Instalasi standard pendukung workshop building (air, oil, elektrik, plumbing) terpasang baik',
      'Kebersihan dan kerapihan workshop (5S) diterapkan sebelum, selama, dan setelah aktivitas',
      'Pemasangan kamera CCTV di workshop dipastikan berfungsi dan dapat diakses oleh HO',
      'Transaksi Reservation dibuat di SAP untuk meminta material yang berstatus stock item',
      'Purchase Requisition (PR) dibuat di SAP untuk memesan material berstatus Non-Stock Item',
      'Mekanik yang menggunakan Power Tools memiliki izin mengemudi peralatan (KIMPER) khusus',
      'Peralatan ukur (Torque Wrench, dll) dikalibrasi berkala setiap 6 bulan sekali',
      'Audit berkala Tools Room diadakan setiap 1 bulan sekali oleh LCE dan Tool Keeper',
      'Peminjaman tools di Tool Room wajib menggunakan sistem pemindaian barcode yang valid',
      'Pengelasan (welding) dipastikan tidak dilakukan pada chassis, hub, dan differential unit hauler',
    ],
    quiz: [
      {
        q: 'Jenis material request di SAP yang digunakan untuk meminta material yang sudah tersedia di gudang disebut?',
        opts: ['Purchase Requisition (PR)', 'Reservation', 'Credit Return', 'Warehouse Issue'],
        ans: 1,
      },
      {
        q: 'Berapa jangka waktu wajib pelaksanaan audit Tools Room oleh LCE dan Tool Keeper?',
        opts: ['Setiap akhir shift', 'Setiap 1 bulan sekali', 'Setiap 3 bulan sekali', 'Setiap tahun sekali'],
        ans: 1,
      },
      {
        q: 'Berapa jangka waktu wajib pelaksanaan kalibrasi untuk alat ukur jenis "Manual Torque Wrench"?',
        opts: ['Setiap 1 bulan sekali', 'Setiap 3 bulan sekali', 'Setiap 6 bulan sekali', 'Setiap tahun sekali'],
        ans: 2,
      },
      {
        q: 'Di area mana pengelasan (welding) dilarang keras untuk dilakukan pada unit hauler?',
        opts: ['Vessel dan end frame', 'Kabin dan tangga', 'Chassis, hub, dan differential', 'Muffler dan rock ejector'],
        ans: 2,
      },
      {
        q: 'Sertifikasi wajib apakah yang harus dimiliki oleh welder untuk dapat mendukung aktivitas perbaikan attachment?',
        opts: ['Sertifikat BMC', 'Sertifikat 3G dari BNSP', 'KIMPER Power Tools', 'Izin K3 Listrik'],
        ans: 1,
      },
    ],
    glossary: {
      PR: 'Purchase Requisition — dokumen permintaan pembelian suku cadang non-stok ke SM',
      OHC: 'Overhead Crane — derek jembatan pemindah material berat di workshop',
      OAW: 'Oxy-Acetylene Welding — sistem las gas menggunakan campuran oksigen dan asetilen',
      SMAW: 'Shielded Metal Arc Welding — sistem las menggunakan elektroda terbungkus',
    },
  },
  {
    id: 13,
    title: 'Budgeting & Controlling',
    sub: 'Penyusunan budget IBS, opex R&M, dan pengendalian biaya',
    icon: '💰',
    color: 'green',
    roles: ['all', 'gl', 'lce'],
    ringkasan: [
      {
        heading: 'Definisi Anggaran & Pembiayaan',
        type: 'bullets',
        items: [
          'Master budget R&M: Perkiraan biaya R&M terencana 1 tahun ke depan, dilakukan revisi setiap 6 bulan berjalan.',
          'IBS (Integrated Budgeting System): Sistem penyusunan budget terintegrasi antara engineering, produksi, plant, dan departemen terkait berdasarkan target produksi customer.',
          'R&M Cost (R&M Cost): Biaya dari aktivitas repair & maintenance dari production, support, & support maintenance (kategori opex).',
          'Accrued Cost: Biaya yang diakui atas pekerjaan selesai dieksekusi namun dokumennya masih dalam proses approval berjenjang di sistem.',
        ],
      },
      {
        heading: 'Kebijakan Penyusunan Budget IBS',
        type: 'bullets',
        items: [
          'Unit berstatus AV (available) dan RFU (ready for use) wajib diinput ke master equipment IBS.',
          'Estimasi service meter reading (SMR) awal periode wajib diinput.',
          'Rencana moving (mutasi, scrap, reman), unit EMC, serta budget support (mekanik kontrak, rotable, tools) wajib diinput.',
          'BUS factor diinput ke Equipment Maintenance List IBS untuk estimasi budget repair (unscheduled).',
        ],
      },
      {
        heading: 'Kebijakan Pengendalian Biaya (Cost Control)',
        type: 'bullets',
        items: [
          'Transaksi spare part yang telah diterima (received) wajib segera diposting maksimal dalam 1x24 jam setelah proses receive.',
          'PIC budget & cost control melakukan review cost setiap hari melalui aplikasi web EWAMAC (cost by activity & by structure).',
          'PIC mengontrol total biaya agar tidak melebihi budget dicanangkan (<=100%).',
          'PIC wajib membuat PICA secara weekly jika cost berjalan > 100% dari budget proporsional.',
          'PIC wajib membuat PICA monthly jika actual R&M cost terealisasi berada < 95% atau > 100%.',
        ],
      },
    ],
    checklist: [
      'Revisi terhadap Master Budget R&M disusun secara berkala setiap 6 bulan berjalan',
      'Unit produksi berstatus AV dan RFU didaftarkan ke dalam master equipment IBS',
      'Estimasi pencapaian SMR di awal periode diinput ke dalam master budget IBS',
      'Posting transaksi spare part yang telah diterima diselesaikan maksimal dalam 1x24 jam',
      'Accrued Cost diajukan pada akhir periode budget untuk pekerjaan yang belum terposting',
      'Cost surcharge hasil transaksi single rate diselesaikan dokumennya maksimal 2 bulan',
      'PIC Budget & Cost Control melakukan peninjauan biaya (review cost) setiap hari di EWAMAC',
      'PIC mengontrol total biaya pengeluaran agar tidak melebihi budget (maksimal 100%)',
      'Dokumen PICA dibuat secara weekly jika cost berjalan melebihi 100% dari budget',
      'Laporan PICA monthly disusun jika actual R&M cost terealisasi berada di bawah 95% atau di atas 100%',
    ],
    quiz: [
      {
        q: 'Berapa jangka waktu dilakukannya revisi terhadap dokumen perencanaan Master Budget R&M?',
        opts: ['Setiap 1 bulan sekali', 'Setiap 3 bulan berjalan', 'Setiap 6 bulan berjalan', 'Setiap akhir tahun'],
        ans: 2,
      },
      {
        q: 'Transaksi spare part yang telah diterima (received) wajib segera diposting maksimal dalam waktu?',
        opts: ['Paling lambat 1x12 jam', 'Paling lambat 1x24 jam', 'Paling lambat 1x48 jam', 'Tunggu hingga akhir bulan'],
        ans: 1,
      },
      {
        q: 'Biaya yang diakui atas pekerjaan yang telah selesai dieksekusi namun dokumennya masih dalam persetujuan berjenjang disebut?',
        opts: ['Direct Cost', 'Surcharge', 'Accrued Cost', 'Realisasi Accrued'],
        ans: 2,
      },
      {
        q: 'Kapan PIC Budget & Cost Control wajib membuat laporan perbaikan (PICA) secara mingguan (weekly)?',
        opts: [
          'Jika cost terealisasi berjalan melebihi 100% dari budget proporsional dicanangkan',
          'Jika cost terealisasi berjalan di bawah 95% dari budget dicanangkan',
          'Setiap kali terjadi transaksi pengadaan spare part',
          'Setiap akhir shift kerja pelaksana'],
        ans: 0,
      },
      {
        q: 'Apa nama modul/aplikasi berbasis web yang digunakan oleh Plant Division untuk memantau dan mengontrol realisasi biaya?',
        opts: ['MAMADATA', 'SIM Mobile', 'IBS SAP S/4HANA', 'EWAMAC (Early Warning Maintenance Cost)'],
        ans: 3,
      },
    ],
    glossary: {
      IBS: 'Integrated Budgeting System — sistem penyusunan budget terintegrasi Plant, Produksi & Engineering',
      SMR: 'Service Meter Reading — jam operasi unit (hour meter)',
      EWAMAC: 'Early Warning Maintenance Cost — aplikasi pemantau deviasi biaya perawatan',
      OPEX: 'Operational Expenditure — biaya operasional harian perawatan',
    },
  },
  {
    id: 14,
    title: 'Equipment Maintenance Contract (EMC)',
    sub: 'Kemitraan, persyaratan kontrak, dan audit EMC tahunan',
    icon: '🤝',
    color: 'blue',
    roles: ['all', 'lce'],
    ringkasan: [
      {
        heading: 'Definisi Kemitraan EMC',
        type: 'bullets',
        items: [
          'Maintenance: Proses perawatan equipment mencakup pencegahan & perbaikan untuk mencapai performance puncak (PA & Reliability) & efisiensi biaya merujuk manufaktur.',
          'Equipment Maintenance Contract (EMC): Ikatan kerjasama perawatan antara PAMA & vendor untuk menjamin performance puncak.',
          'Tujuan Kemitraan: Jaminan back up komponen, after sales service lebih baik, kemudahan negosiasi, jaminan pelaksanaan menyeluruh sejak awal.',
          'Unit Rekomendasi EMC: Big Drilling Machine, Big Digger Machine, Heavy Dump Truck, Articulate Dump Truck, atau model baru.',
        ],
      },
      {
        heading: 'Persyaratan Kontrak & Laporan',
        type: 'bullets',
        items: [
          'EMC harus mengatur: formal kontrak, durasi, daftar unit, prasyarat pemutusan, ruang lingkup kerja (preventive, corrective, predictive), ruang lingkup harga, fasilitas pendukung, kondisi khusus (garansi, rencana kerja, review periods, force majeure, perselisihan/kehilangan/kerusakan).',
          'Laporan Management Report: Penyedia EMC wajib mengirimkan Daily, Weekly, Monthly & Yearly report.',
          'Persyaratan User EMC: Quality maintenance, Maintenance Improvement, perbandingan dengan Self Maintenance (Cost & Benefit).',
        ],
      },
      {
        heading: 'Sistem Pengawasan (EMC Audit System)',
        type: 'bullets',
        items: [
          'Audit berkala dilakukan setiap 1 tahun sekali oleh User EMC (Pemakai Jasa).',
          'Cakupan audit: Quality dan Quantity Maintenance Process, Quality dan Quantity Maintenance Improvement, Quality manajemen organisasi, Pemenuhan item kontrak (Infrastruktur).',
          'Tim Audit: Staff Maintenance Process Expert HO, Plant Expert Coordinator Distrik, dan Staff Supplier HO.',
          'Evaluasi EMC: Maintenance Performance (Safety, PA, MTBF, Breakdown Schedule), Availability Self Resources (Material, Man, Tools, Facility, Support), dan parameter maintenance disepakati.',
        ],
      },
    ],
    checklist: [
      'Unit produksi kategori Big Digger atau model baru dikelola menggunakan kemitraan EMC',
      'Rencana kerja sama EMC disusun merujuk pada Standar Parameter Pemilihan & Penetapan EMC',
      'Kontrak formal mengatur dengan jelas hak, kewajiban, dan prasyarat pemutusan kerja sama',
      'Penyedia EMC mengirimkan laporan performa secara rutin (Daily, Weekly, Monthly, Yearly)',
      'User EMC melakukan pengawasan berkala melalui EMC Audit System setahun sekali',
      'Audit EMC mencakup penilaian mutu proses perawatan (Maintenance Process)',
      'Audit EMC mengevaluasi ketersediaan sumber daya mandiri (Availability Self Resources)',
      'Tim audit melibatkan perwakilan dari Distrik (PEC) dan Head Office secara terintegrasi',
      'Evaluasi pencapaian safety dan physical availability (PA) dilakukan secara periodik',
      'Kesesuaian parameter pendukung (six parameter PS, backlog) dipantau di dalam forum review',
    ],
    quiz: [
      {
        q: 'Kategori unit produksi manakah di bawah ini yang direkomendasikan untuk dikelola dengan sistem kemitraan EMC?',
        opts: [
          'Unit Light Duty (LD) dan pompa dewatering',
          'Big Drilling Machine, Big Digger Machine, Heavy Dump Truck, Articulate Dump Truck, atau model baru',
          'Hanya unit support pendukung kelistrikan',
          'Semua unit produksi yang beroperasi di ROM',
        ],
        ans: 1,
      },
      {
        q: 'Siapa yang berkewajiban melakukan sistem pengawasan atas implementasi kontrak melalui EMC Audit System?',
        opts: ['Tim Audit Vendor', 'User EMC (Pemakai Jasa EMC)', 'Plant Admin', 'Supply Management Head'],
        ans: 1,
      },
      {
        q: 'Berapa jangka waktu wajib pelaksanaan audit pengawasan kontrak kerja sama EMC?',
        opts: ['Setiap akhir shift', 'Setiap 1 bulan sekali', 'Setiap 1 tahun sekali', 'Setiap 2 tahun sekali'],
        ans: 2,
      },
      {
        q: 'Apa saja parameter yang diukur di dalam pengkajian aspek "Availability Self Resources" saat audit EMC?',
        opts: [
          'Material, Man, Tools, Facility, dan Support',
          'Safety, PA, MTBF, dan Breakdown Schedule',
          'Garansi, Rencana Kerja, dan Force Majeure',
          'Daily, Weekly, Monthly, dan Yearly Report',
        ],
        ans: 0,
      },
      {
        q: 'Siapa saja anggota tim audit yang berwenang melakukan audit implementasi kemitraan EMC di lapangan?',
        opts: [
          'Group Leader dan Mekanik pelaksana',
          'Staff Maintenance Process Expert HO, Plant Expert Coordinator di Distrik, dan Staff Supplier HO',
          'Hanya tim auditor eksternal independen',
          'Technical Expert dari pihak vendor saja',
        ],
        ans: 1,
      },
    ],
    glossary: {
      EMC: 'Equipment Maintenance Contract — kontrak kerja sama perawatan unit dengan mitra kerja',
      PEC: 'Plant Expert Coordinator — koordinator ahli dari divisi Plant',
      HO: 'Head Office — kantor pusat pengambil kebijakan strategis',
      PM: 'Preventive Maintenance — program pemeliharaan terencana pencegahan kerusakan',
    },
  },
  {
    id: 15,
    title: 'Risk Management',
    sub: 'Identifikasi bahaya, pencegahan cedera, JSA, dan program ESG',
    icon: '⚠️',
    color: 'red',
    roles: ['all', 'lce', 'mekanik', 'gl'],
    ringkasan: [
      {
        heading: 'Definisi & Prosedur Keselamatan Kerja',
        type: 'bullets',
        items: [
          'Risk: Segala risiko pekerjaan maintenance yang dapat menyebabkan insiden (nearmiss, property damage, unit burn, injury).',
          'Audit Risk Management: Evaluasi sistematis kepatuhan proses manajemen risiko.',
          'Safety Behaviour Karyawan Baru: Wajib mendapatkan pembekalan SHE sebelum bekerja (Program 11 Hari Bersama Plant SHE Coordinator: training, praktik, diskusi). Kelulusan: Nilai Post Test wajib 100, divalidasi oleh Plant SHE Coordinator.',
          'Mekanik kembali dari cuti/training/tinggalkan site > 7 hari wajib mengerjakan Mechanic Risk Index (MRI) secara online.',
          'Penilaian MRI: Hijau (>94: boleh kerja), Kuning (89-94: boleh kerja non-high risk, C&C GL max H+1), Merah (<89: tidak boleh kerja, C&C oleh METL).',
        ],
      },
      {
        heading: 'Pencegahan Cedera & JSA',
        type: 'bullets',
        items: [
          'Hand & Finger Injury Prevention Program: GL & Mechanic wajib mitigasi bahaya menggunakan JSA Revisi-9. 4 Poin Penting JSA wajib dicentang (√). JSA divalidasi GL & di-over observasi oleh METL.',
          'Radius 1-meter Bebas Injury (R1BI): Identifikasi bahaya radius 1 meter berbasis vlog. GL wajib R1BI 2x sehari; Staf non-GL 1x seminggu; Mechanic/Welder/Tyreman terpapar 1x seminggu.',
          'HIRA (Hazard Identification & Risk Assessment): Direview berkala/saat insiden/aktivitas baru. High Risk di-mitigasi H-1, inspeksi PEC (1x/aktivitas), TL (3 jam sekali), GL (1 jam sekali).',
        ],
      },
      {
        heading: 'Program ESG (Environmental, Social, & Governance)',
        type: 'pills',
        pills: [
          'Limbah & Emisi',
          'Energi Terbarukan',
          'Hak Karyawan',
          'Transparansi',
          'Fuel Efficiency (GMC, FECO)',
          'Hybrid Equipment',
          'Solar PV tower lamp',
          'X-Electrical Equipment',
        ],
      },
    ],
    checklist: [
      'Karyawan baru menyelesaikan Program 11 Hari Bersama Plant SHE Coordinator',
      'Lembar hasil penilaian keselamatan kerja ditandatangani oleh Plant SHE Coordinator',
      'Mekanik yang meninggalkan site > 7 hari menyelesaikan re-induksi safety dan ujian MRI',
      'Mekanik dengan nilai MRI Kuning (89-94) diberikan C&C oleh GL maksimal dalam 1 hari',
      'JSA dibuat menggunakan Form JSA Revisi-9 dengan 4 poin penting dicentang',
      'Seluruh pekerja menandatangani lembar dokumen JSA sebelum aktivitas dimulai',
      'GL melaksanakan tinjauan bahaya radius 1 meter (R1BI) minimal 2 kali sehari menggunakan vlog',
      'Perencanaan mitigasi bahaya aktivitas High Risk disiapkan lengkap pada H-1',
      'Inspeksi berkala di area kerja dilakukan berkolaborasi dengan SHE Department (MSMI)',
      'Aktivitas penunjang ESG (Fuel efficiency, Hybrid, Solar PV, X-Electrical) diterapkan berkelanjutan',
    ],
    quiz: [
      {
        q: 'Berapa nilai minimal ujian post test yang harus dipenuhi karyawan baru dalam program pembekalan SHE?',
        opts: ['Nilai Post Test wajib 70', 'Nilai Post Test wajib 80', 'Nilai Post Test wajib 90', 'Nilai Post Test wajib 100'],
        ans: 3,
      },
      {
        q: 'Apa tindakan yang harus dilakukan jika hasil nilai ujian online MRI mekanik berkisar antara 89 - 94 (Kuning)?',
        opts: [
          'Tidak diperbolehkan bekerja sama sekali di seluruh area',
          'Boleh bekerja pekerjaan non-high risk dan mendapatkan C&C oleh GL maksimal H+1',
          'Bebas bekerja semua jenis pekerjaan tanpa pengawasan',
          'Wajib mengikuti ulang program magang selama 1 bulan penuh',
        ],
        ans: 1,
      },
      {
        q: 'Bentuk form standar JSA wajib yang digunakan untuk mendukung keselamatan kerja di Plant Division adalah?',
        opts: ['Form JSA Revisi-1', 'Form JSA Revisi-5', 'Form JSA Revisi-9', 'Form JSA Revisi-12'],
        ans: 2,
      },
      {
        q: 'Berapa frekuensi wajib peninjauan bahaya radius 1 meter (R1BI) menggunakan vlog bagi Group Leader?',
        opts: ['Minimal 1 kali seminggu', 'Minimal 2 kali sehari (2x/days)', 'Minimal 3 jam sekali', 'Setiap akhir shift saja'],
        ans: 1,
      },
      {
        q: 'Program efisiensi bahan bakar untuk mengurangi emisi gas buang di pertambangan dalam mendukung ESG disebut?',
        opts: ['Fuel Efficiency & Emission Program', 'Hybrid Equipment Utilization', 'Solar PV Utilization', 'X-Electrical Equipment Utilization'],
        ans: 0,
      },
    ],
    glossary: {
      MRI: 'Mechanic Risk Index — instrumen evaluasi kesiapan keselamatan mekanik setelah cuti',
      R1BI: 'Radius 1-meter Bebas Injury — metode identifikasi bahaya di area kerja berbasis vlog',
      HIRA: 'Hazard Identification & Risk Assessment — identifikasi bahaya dan penilaian risiko',
      ESG: 'Environmental, Social, and Governance — komitmen keberlanjutan lingkungan, sosial, & tata kelola',
    },
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// KONSTANTE & WARNA PREMIUM DARK MODE
// ─────────────────────────────────────────────────────────────────────────────

const ROLE_LABELS: Record<Role, string> = {
  all: 'Semua',
  mekanik: 'Mekanik',
  gl: 'Group Leader',
  lce: 'LCE / MTE',
};

const COLOR_MAP: Record<
  string,
  { bg: string; border: string; glow: string; badge: string }
> = {
  blue:   { bg: '#0A1929', border: '#1E4976', glow: '#3B82F6', badge: '#60A5FA' },
  green:  { bg: '#0A1F0A', border: '#1A5C1A', glow: '#22C55E', badge: '#86EFAC' },
  amber:  { bg: '#1C1400', border: '#6B4800', glow: '#F59E0B', badge: '#FCD34D' },
  red:    { bg: '#1C0505', border: '#6B1414', glow: '#EF4444', badge: '#FCA5A5' },
  purple: { bg: '#12103A', border: '#3D2D8A', glow: '#A855F7', badge: '#C084FC' },
  teal:   { bg: '#001C18', border: '#0E5C4A', glow: '#14B8A6', badge: '#5EEAD4' },
  coral:  { bg: '#1C0A00', border: '#6B3000', glow: '#F97316', badge: '#FDB975' },
};

// ─────────────────────────────────────────────────────────────────────────────
// CSS GLOBAL — DARK MODE TOTAL, SMOOTH, PROFESSIONAL
// ─────────────────────────────────────────────────────────────────────────────

const GLOBAL_CSS = `
  :root {
    --bg-page:           #050508;
    --surface:           #0C0C12;
    --surface-secondary: #121218;
    --surface-tertiary:  #1A1A24;
    --surface-hover:     #20202E;
    --border:            #222232;
    --border-subtle:     #1A1A28;
    --text-primary:      #F0F0F8;
    --text-secondary:    #A8A8C0;
    --text-muted:        #5A5A78;
    --accent:            #4F8EF7;
    --accent-dim:        #3A6FC0;
    --accent-glow:       rgba(79, 142, 247, 0.14);
    --accent-glow-strong:rgba(79, 142, 247, 0.28);
    --success:           #22C55E;
    --danger:            #EF4444;
    --radius-sm:         10px;
    --radius-md:         16px;
    --radius-lg:         22px;
    --radius-xl:         28px;
  }
  html, body {
    margin: 0; padding: 0;
    background-color: var(--bg-page);
    font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
    color: var(--text-primary);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    touch-action: pan-y;
    -webkit-tap-highlight-color: transparent;
    overscroll-behavior: none;
  }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  input, textarea { font-family: inherit; }
  input[type="text"] {
    font-size: 16px !important;
    user-select: text;
    -webkit-user-select: text;
  }

  /* Scrollbar custom */
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }
  ::-webkit-scrollbar-thumb:hover { background: var(--text-muted); }

  .scroll-x-container {
    display: flex; gap: 8px;
    overflow-x: auto; padding-bottom: 4px;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
  }
  .scroll-x-container::-webkit-scrollbar { display: none; }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }
  .grid-container {
    display: grid; gap: 12px;
    grid-template-columns: 1fr;
  }
  @media (min-width: 480px) {
    .grid-container { grid-template-columns: repeat(2, 1fr); }
  }
  @media (min-width: 800px) {
    .grid-container { grid-template-columns: repeat(3, 1fr); }
  }

  /* Portrait warning */
  .portrait-warning {
    display: none; position: fixed; inset: 0;
    background: var(--bg-page); z-index: 10000;
    align-items: center; justify-content: center;
    flex-direction: column; color: var(--text-primary);
    text-align: center; padding: 24px;
  }
  @media screen and (orientation: landscape) and (max-height: 520px) {
    .portrait-warning { display: flex; }
  }

  /* Icon wrapper */
  .icon-wrapper {
    display: inline-flex;
    align-items: center; justify-content: center;
    transition: transform 0.22s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  }
  .clickable-card:active .icon-wrapper {
    transform: scale(1.18) rotate(-5deg);
  }

  /* Cards */
  .clickable-card {
    transition: transform 0.14s ease, box-shadow 0.14s ease, opacity 0.14s ease;
    cursor: pointer; user-select: none;
  }
  .clickable-card:active {
    transform: scale(0.97);
    opacity: 0.9;
  }
  button, .clickable-card, .quiz-option-button {
    user-select: none;
    -webkit-user-select: none;
  }
  button {
    transition: transform 0.12s ease, opacity 0.12s ease, background 0.15s ease;
    cursor: pointer;
  }
  button:active { transform: scale(0.96); opacity: 0.88; }

  /* Modal */
  .modal-overlay {
    position: fixed; inset: 0;
    background: rgba(0, 0, 0, 0.82);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    display: flex; align-items: flex-end; justify-content: center;
    z-index: 1000;
    animation: overlayIn 0.22s ease;
  }
  @keyframes overlayIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  .modal-content {
    background: var(--surface);
    width: 100%; height: 90vh;
    display: flex; flex-direction: column;
    border-radius: 24px 24px 0 0;
    border: 1px solid var(--border);
    border-bottom: none;
    box-shadow: 0 -16px 48px rgba(0,0,0,0.7), 0 0 0 0.5px rgba(255,255,255,0.04) inset;
    animation: slideUp 0.28s cubic-bezier(0.12, 0.8, 0.44, 1);
    will-change: transform;
  }
  @keyframes slideUp {
    from { transform: translateY(100%); }
    to   { transform: translateY(0); }
  }
  @media (min-width: 660px) {
    .modal-overlay { align-items: center; }
    .modal-content {
      width: min(680px, 94vw); height: 84vh;
      border-radius: 20px; border: 1px solid var(--border);
      animation: fadeInUp 0.22s cubic-bezier(0.2, 0.9, 0.4, 1);
    }
  }
  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(28px) scale(0.98); }
    to   { opacity: 1; transform: translateY(0)   scale(1); }
  }

  .modal-drag-handle {
    width: 36px; height: 4px;
    background: var(--border);
    border-radius: 2px;
    margin: 10px auto 2px;
    flex-shrink: 0;
  }
  @media (min-width: 660px) { .modal-drag-handle { display: none; } }

  /* Quiz buttons */
  .quiz-option-button {
    width: 100%; text-align: left;
    white-space: normal; word-break: break-word;
    font-size: 13.5px; padding: 13px 15px;
    line-height: 1.45;
    border-radius: var(--radius-md);
    transition: all 0.13s ease;
  }
  .quiz-option-button:hover:not(:disabled) {
    filter: brightness(1.08);
  }

  /* PDF Offer Card */
  .pdf-offer-card {
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
    text-align: center; gap: 20px;
    padding: 40px 24px;
    border-radius: var(--radius-xl);
    border: 1.5px dashed var(--border);
    background: var(--surface-secondary);
    min-height: 300px;
    animation: fadeInUp 0.3s ease;
  }
  .pdf-offer-icon {
    width: 72px; height: 72px;
    border-radius: var(--radius-lg);
    background: linear-gradient(135deg, rgba(79,142,247,0.18), rgba(168,85,247,0.14));
    display: flex; align-items: center; justify-content: center;
    font-size: 32px;
    border: 1px solid rgba(79,142,247,0.2);
    box-shadow: 0 8px 24px rgba(79,142,247,0.12);
  }
  .pdf-open-btn {
    padding: 14px 28px;
    border-radius: 40px;
    background: var(--accent);
    border: none; color: #fff;
    font-weight: 700; font-size: 14px;
    letter-spacing: 0.2px;
    cursor: pointer;
    box-shadow: 0 4px 16px rgba(79,142,247,0.35);
    transition: all 0.15s ease;
  }
  .pdf-open-btn:hover { background: #3d7de8; box-shadow: 0 6px 20px rgba(79,142,247,0.45); }

  /* Input focus */
  input:focus { outline: none; border-color: var(--accent) !important; box-shadow: 0 0 0 3px var(--accent-glow); }

  /* Stat card hover */
  .stat-card {
    transition: transform 0.14s ease, box-shadow 0.14s ease;
  }
  .stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0,0,0,0.3);
  }

  /* Progress bar shimmer */
  @keyframes shimmer {
    0%   { background-position: -200% center; }
    100% { background-position:  200% center; }
  }
  .progress-bar-active {
    background: linear-gradient(90deg, var(--accent-dim), var(--accent), #A78BFA, var(--accent));
    background-size: 200% auto;
    animation: shimmer 3s linear infinite;
  }
`;

// ─────────────────────────────────────────────────────────────────────────────
// HELPER COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

const Pill = React.memo(({ text }: { text: string }) => (
  <span
    style={{
      display: 'inline-block', fontSize: 12,
      padding: '5px 12px', borderRadius: 20,
      border: '0.5px solid var(--border)',
      background: 'var(--surface-tertiary)',
      color: 'var(--text-secondary)',
      marginRight: 6, marginBottom: 6, fontWeight: 500,
    }}
  >
    {text}
  </span>
));

const FlowStep = React.memo(({ steps }: { steps: string[] }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', margin: '12px 0' }}>
    {steps.map((s, i) => (
      <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{
          fontSize: 12, padding: '7px 13px', borderRadius: 40,
          background: 'var(--surface-tertiary)', border: '0.5px solid var(--border)',
          color: 'var(--accent)', fontWeight: 500,
        }}>
          {s}
        </span>
        {i < steps.length - 1 && (
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>→</span>
        )}
      </span>
    ))}
  </div>
));

const SimpleTable = React.memo(({ headers, rows, note }: { headers: string[]; rows: string[][]; note?: string }) => (
  <div style={{
    overflowX: 'auto', marginTop: 12,
    borderRadius: 'var(--radius-md)', border: '1px solid var(--border)',
    background: 'var(--surface-secondary)',
  }}>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
      <thead>
        <tr style={{ background: 'var(--surface-tertiary)' }}>
          {headers.map((h, i) => (
            <th key={i} style={{
              padding: '11px 12px', textAlign: 'left', fontWeight: 600,
              color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)',
              whiteSpace: 'nowrap', letterSpacing: '0.2px',
            }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, ri) => (
          <tr key={ri} style={{
            borderBottom: ri === rows.length - 1 ? 'none' : '1px solid var(--border-subtle)',
          }}>
            {row.map((cell, ci) => (
              <td key={ci} style={{
                padding: '11px 12px', color: 'var(--text-primary)', whiteSpace: 'nowrap',
              }}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    {note && (
      <div style={{
        padding: '10px 12px', borderTop: '1px solid var(--border)',
        fontSize: 11, color: 'var(--text-muted)', fontStyle: 'italic', lineHeight: 1.5,
      }}>{note}</div>
    )}
  </div>
));

const KPIGrid = React.memo(({ kpis }: { kpis: { name: string; formula: string }[] }) => (
  <div style={{
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: 10, marginTop: 12,
  }}>
    {kpis.map((k, i) => (
      <div key={i} style={{
        background: 'var(--surface-tertiary)', borderRadius: 'var(--radius-md)',
        padding: '12px', border: '1px solid var(--border)',
      }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent)', marginBottom: 6 }}>{k.name}</div>
        <div style={{ fontFamily: 'monospace', fontSize: 10, color: 'var(--text-secondary)', wordBreak: 'break-all', lineHeight: 1.3 }}>{k.formula}</div>
      </div>
    ))}
  </div>
));

// ─────────────────────────────────────────────────────────────────────────────
// TAB REFERENSI — DENGAN KONFIRMASI BUKA FILE
// ─────────────────────────────────────────────────────────────────────────────

const RefrensiTab = React.memo(({ mod }: { mod: ModuleData }) => {
  const [pdfUrl, setPdfUrl]   = useState('');
  const [checking, setChecking] = useState(true);
  const [fileExists, setFileExists] = useState(true);

  useEffect(() => {
    setChecking(true);
    setFileExists(true);
    const fileName = `EL${mod.id} PMMS 2025.pdf`;
    const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
    const url = data?.publicUrl || '';
    setPdfUrl(url);
    if (!url) { setFileExists(false); setChecking(false); return; }
    fetch(url, { method: 'HEAD' })
      .then(res => setFileExists(res.ok))
      .catch(() => setFileExists(false))
      .finally(() => setChecking(false));
  }, [mod.id]);

  const fileName = `EL${mod.id} PMMS 2025.pdf`;

  if (checking) {
    return (
      <div className="pdf-offer-card">
        <div style={{ fontSize: 28, opacity: 0.4 }}>📄</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Memeriksa dokumen...</div>
      </div>
    );
  }

  if (!fileExists) {
    return (
      <div className="pdf-offer-card">
        <div style={{ fontSize: 36 }}>⚠️</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>
            Dokumen Belum Tersedia
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            File <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{fileName}</span> belum diunggah ke server.<br />Hubungi admin untuk informasi lebih lanjut.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pdf-offer-card">
      <div className="pdf-offer-icon">📄</div>
      <div>
        <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>
          Dokumen Referensi Tersedia
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          File resmi <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{fileName}</span> siap dibuka di browser Anda.
        </div>
      </div>
      <button className="pdf-open-btn" onClick={() => window.open(pdfUrl, '_blank')}>
        ↗ Buka Dokumen
      </button>
      <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: -4 }}>
        Sumber: PAMA Maintenance Management System · PMMS 2025
      </div>
    </div>
  );
});



// ─────────────────────────────────────────────────────────────────────────────
// TAB RINGKASAN
// ─────────────────────────────────────────────────────────────────────────────

const RingkasanTab = React.memo(({ mod }: { mod: ModuleData }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
    {mod.ringkasan.map((sec, i) => (
      <div key={i} style={{
        paddingBottom: i < mod.ringkasan.length - 1 ? 18 : 0,
        borderBottom: i < mod.ringkasan.length - 1 ? '1px solid var(--border-subtle)' : 'none',
      }}>
        <h3 style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 10, color: 'var(--text-primary)', letterSpacing: '0.1px' }}>
          {sec.heading}
        </h3>
        {sec.type === 'bullets' && (
          <>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
              {sec.items!.map((item, j) => (
                <li key={j} style={{
                  fontSize: 13, color: 'var(--text-secondary)',
                  padding: '5px 0 5px 16px', position: 'relative', lineHeight: 1.55,
                }}>
                  <span style={{ position: 'absolute', left: 0, top: 7, fontSize: 10, color: 'var(--accent)' }}>◆</span>
                  {item}
                </li>
              ))}
            </ul>
            {sec.note && (
              <p style={{
                fontSize: 11.5, color: 'var(--text-muted)', marginTop: 10, fontStyle: 'italic',
                paddingLeft: 16, lineHeight: 1.5,
                borderLeft: '2px solid var(--border)', paddingTop: 4, paddingBottom: 4,
              }}>{sec.note}</p>
            )}
          </>
        )}
        {sec.type === 'pills' && (
          <div style={{ marginTop: 6 }}>
            {sec.pills!.map((p, j) => <Pill key={j} text={p} />)}
          </div>
        )}
        {sec.type === 'flow' && <FlowStep steps={sec.steps!} />}
        {sec.type === 'kpi'  && <KPIGrid kpis={sec.kpis!} />}
        {sec.type === 'table' && <SimpleTable headers={sec.headers!} rows={sec.rows!} note={sec.note} />}
      </div>
    ))}
  </div>
));

// ─────────────────────────────────────────────────────────────────────────────
// TAB CHECKLIST
// ─────────────────────────────────────────────────────────────────────────────

const ChecklistTab = React.memo(({ mod }: { mod: ModuleData }) => {
  const { checklistStates, setChecklistState } = useAppContext();
  const checked = checklistStates[mod.id] || Array(mod.checklist.length).fill(false);

  const toggle = useCallback((i: number) => {
    const next = [...checked];
    next[i] = !next[i];
    setChecklistState(mod.id, next);
  }, [checked, mod.id, setChecklistState]);

  const reset = useCallback(() => {
    setChecklistState(mod.id, Array(mod.checklist.length).fill(false));
  }, [mod.id, setChecklistState]);

  const done = checked.filter(Boolean).length;
  const pct  = Math.round((done / mod.checklist.length) * 100);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 15 }}>{done}</span>
          <span>/{mod.checklist.length} selesai</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 80, height: 5, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: 'var(--success)', borderRadius: 3, transition: 'width .3s ease' }} />
          </div>
          <span style={{ fontSize: 11.5, color: pct === 100 ? 'var(--success)' : 'var(--text-muted)', fontWeight: 700 }}>{pct}%</span>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {mod.checklist.map((item, i) => (
          <div key={i} onClick={() => toggle(i)} style={{
            display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer',
            padding: '13px 15px', borderRadius: 'var(--radius-md)', fontSize: 13, lineHeight: 1.45,
            border: `1px solid ${checked[i] ? 'rgba(34,197,94,0.35)' : 'var(--border)'}`,
            background: checked[i] ? 'rgba(34,197,94,0.07)' : 'var(--surface-secondary)',
            color: 'var(--text-primary)', userSelect: 'none',
            transition: 'all 0.15s ease',
          }}>
            <div style={{
              width: 21, height: 21, borderRadius: 6, flexShrink: 0,
              border: `2px solid ${checked[i] ? 'var(--success)' : 'var(--border)'}`,
              background: checked[i] ? 'var(--success)' : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#000', fontSize: 11, fontWeight: 700,
              transition: 'all 0.15s ease',
            }}>
              {checked[i] ? '✓' : ''}
            </div>
            <span style={{ flex: 1, textDecoration: checked[i] ? 'line-through' : 'none', color: checked[i] ? 'var(--text-muted)' : 'var(--text-primary)', transition: 'all 0.15s ease' }}>
              {item}
            </span>
          </div>
        ))}
      </div>
      <button onClick={reset} style={{
        marginTop: 18, fontSize: 13, padding: '12px 16px',
        border: '1px solid var(--border)', borderRadius: 40,
        background: 'var(--surface-tertiary)', cursor: 'pointer',
        color: 'var(--text-secondary)', fontWeight: 600, width: '100%',
      }}>
        ↺ Reset Checklist
      </button>
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// TAB KUIS
// ─────────────────────────────────────────────────────────────────────────────

interface ShuffledOption  { text: string; isCorrect: boolean; }
interface ShuffledQuestion { q: string; opts: ShuffledOption[]; }

const shuffleArr = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

interface QuizOptionProps {
  text: string; isChosen: boolean; isCorrect: boolean;
  submitted: boolean; onClick: () => void;
}
const QuizOption = React.memo(({ text, isChosen, isCorrect, submitted, onClick }: QuizOptionProps) => {
  let bg = 'var(--surface)', border = 'var(--border)', color = 'var(--text-secondary)', fw: any = 'normal';
  if (submitted) {
    if (isCorrect)       { bg = 'rgba(34,197,94,0.1)'; border = 'rgba(34,197,94,0.5)'; color = '#86EFAC'; fw = '600'; }
    else if (isChosen)   { bg = 'rgba(239,68,68,0.1)'; border = 'rgba(239,68,68,0.5)'; color = '#FCA5A5'; }
  } else if (isChosen)   { bg = 'var(--accent-glow)'; border = 'var(--accent)'; color = 'var(--accent)'; fw = '600'; }
  return (
    <button onClick={onClick} disabled={submitted} className="quiz-option-button"
      style={{ background: bg, border: `1px solid ${border}`, color, fontWeight: fw, cursor: submitted ? 'default' : 'pointer' }}
    >
      {text}
    </button>
  );
});

const QuizTab = React.memo(({ mod }: { mod: ModuleData }) => {
  const { setScore } = useAppContext();
  const [answers, setAnswers]     = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [shuffleTrigger, setShuffleTrigger] = useState(0);

  const shuffledQuiz: ShuffledQuestion[] = useMemo(() =>
    shuffleArr(mod.quiz).map(q => ({
      q: q.q,
      opts: shuffleArr(q.opts.map((opt, idx) => ({ text: opt, isCorrect: idx === q.ans }))),
    }))
  , [mod, shuffleTrigger]);

  const choose = useCallback((qi: number, oi: number) => {
    if (!submitted) setAnswers(prev => ({ ...prev, [qi]: oi }));
  }, [submitted]);

  const submit = useCallback(() => {
    setSubmitted(true);
    const correct = shuffledQuiz.reduce((acc, q, qi) => {
      const sel = answers[qi];
      return sel !== undefined && q.opts[sel].isCorrect ? acc + 1 : acc;
    }, 0);
    setScore(mod.id, Math.round((correct / shuffledQuiz.length) * 100));
  }, [shuffledQuiz, answers, mod.id, setScore]);

  const reset = useCallback(() => {
    setAnswers({});
    setSubmitted(false);
    setScore(mod.id, 0);
    setShuffleTrigger(p => p + 1);
  }, [mod.id, setScore]);

  const correctCount = shuffledQuiz.reduce((acc, q, qi) => {
    const sel = answers[qi];
    return sel !== undefined && q.opts[sel].isCorrect ? acc + 1 : acc;
  }, 0);
  const currentScore = Math.round((correctCount / shuffledQuiz.length) * 100);
  const answered     = Object.keys(answers).length;

  return (
    <div>
      {/* Progress answered */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 14, fontSize: 12, color: 'var(--text-muted)',
      }}>
        <span>{answered}/{shuffledQuiz.length} terjawab</span>
        {!submitted && answered > 0 && (
          <span style={{ color: 'var(--accent)' }}>{Math.round((answered / shuffledQuiz.length) * 100)}% selesai</span>
        )}
      </div>

      {shuffledQuiz.map((q, qi) => (
        <div key={qi} style={{
          background: 'var(--surface-secondary)', borderRadius: 'var(--radius-md)',
          padding: 14, marginBottom: 12, border: '1px solid var(--border-subtle)',
        }}>
          <p style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.45, marginBottom: 12, color: 'var(--text-primary)' }}>
            <span style={{ color: 'var(--accent)', marginRight: 6 }}>Q{qi + 1}.</span>{q.q}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {q.opts.map((opt, oi) => (
              <QuizOption
                key={oi}
                text={opt.text}
                isChosen={answers[qi] === oi}
                isCorrect={opt.isCorrect}
                submitted={submitted}
                onClick={() => choose(qi, oi)}
              />
            ))}
          </div>
        </div>
      ))}

      {submitted && (
        <div style={{
          padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: 14,
          background: currentScore >= 80 ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)',
          border: `1px solid ${currentScore >= 80 ? 'rgba(34,197,94,0.35)' : 'rgba(239,68,68,0.35)'}`,
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: currentScore >= 80 ? 'var(--success)' : 'var(--danger)' }}>
            {currentScore}%
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
            {correctCount}/{shuffledQuiz.length} benar — {currentScore >= 80 ? '🏆 Lulus! Sertifikat tersedia.' : '📖 Pelajari kembali dan coba lagi.'}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10 }}>
        {!submitted && (
          <button onClick={submit} disabled={answered < shuffledQuiz.length} style={{
            fontSize: 14, padding: '14px 16px', borderRadius: 40, background: answered < shuffledQuiz.length ? 'var(--surface-tertiary)' : 'var(--accent)',
            border: 'none', flex: 1, color: answered < shuffledQuiz.length ? 'var(--text-muted)' : '#fff',
            cursor: answered < shuffledQuiz.length ? 'not-allowed' : 'pointer', fontWeight: 700,
          }}>
            {answered < shuffledQuiz.length ? `Jawab ${shuffledQuiz.length - answered} soal lagi` : '✓ Lihat Nilai'}
          </button>
        )}
        <button onClick={reset} style={{
          fontSize: 13.5, padding: '14px 16px', borderRadius: 40, background: 'transparent',
          border: '1px solid var(--border)', color: 'var(--text-secondary)',
          cursor: 'pointer', flex: submitted ? 1 : 'unset', fontWeight: 500,
        }}>
          ↺ Ulangi
        </button>
      </div>
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// TAB GLOSARIUM
// ─────────────────────────────────────────────────────────────────────────────

const GlossaryTab = React.memo(({ mod }: { mod: ModuleData }) => {
  const [q, setQ] = useState('');
  const entries = useMemo(() => {
    const lq = q.toLowerCase();
    return Object.entries(mod.glossary).filter(([k, v]) =>
      !q || k.toLowerCase().includes(lq) || v.toLowerCase().includes(lq)
    );
  }, [q, mod.glossary]);

  return (
    <div>
      <div style={{ position: 'relative', marginBottom: 14 }}>
        <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14 }}>🔍</span>
        <input
          placeholder="Cari istilah..."
          value={q}
          onChange={e => setQ(e.target.value)}
          style={{
            width: '100%', padding: '12px 14px 12px 38px', fontSize: 14,
            borderRadius: 40, border: '1px solid var(--border)',
            background: 'var(--surface-secondary)', color: 'var(--text-primary)', outline: 'none',
          }}
        />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {entries.map(([k, v]) => (
          <div key={k} style={{
            padding: '13px 14px', borderRadius: 'var(--radius-md)',
            background: 'var(--surface-secondary)', border: '1px solid var(--border)',
          }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)', fontFamily: 'monospace', letterSpacing: '0.4px' }}>
              {k.replace(/_/g, ' ')}
            </span>
            <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5, display: 'block', marginTop: 5 }}>
              {v}
            </span>
          </div>
        ))}
        {entries.length === 0 && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, padding: 24 }}>
            Istilah "{q}" tidak ditemukan.
          </div>
        )}
      </div>
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// TAB SERTIFIKAT
// ─────────────────────────────────────────────────────────────────────────────

const SertifikatTab = React.memo(({ mod }: { mod: ModuleData }) => {
  const { scores } = useAppContext();
  const sc    = scores[mod.id];
  const lulus = sc !== undefined && sc >= 80;
  const certId = lulus ? `PMMS-2025-E${mod.id.toString().padStart(2, '0')}-${Date.now().toString().slice(-6)}` : null;

  return (
    <div style={{ textAlign: 'center', padding: '2rem 0.5rem' }}>
      {lulus ? (
        <>
          <div style={{ fontSize: 48, fontWeight: 800, color: 'var(--success)', lineHeight: 1 }}>{sc}%</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>Nilai Kuis Element {mod.id}</div>
          <div style={{
            marginTop: 20, background: 'var(--surface-secondary)', padding: '20px 18px',
            borderRadius: 'var(--radius-xl)', border: '1px solid rgba(34,197,94,0.25)',
            boxShadow: '0 4px 20px rgba(34,197,94,0.08)',
          }}>
            <div style={{ fontWeight: 700, color: 'var(--success)', fontSize: 14, letterSpacing: '0.5px' }}>📜 SERTIFIKAT KELULUSAN</div>
            <div style={{ fontSize: 11, marginTop: 10, fontFamily: 'monospace', color: 'var(--text-muted)' }}>ID: {certId}</div>
            <div style={{ fontSize: 12, marginTop: 6, color: 'var(--text-secondary)' }}>Tanggal: {new Date().toLocaleDateString('id-ID')}</div>
            <div style={{ fontSize: 12, marginTop: 2, color: 'var(--text-secondary)' }}>Skor: {sc}%</div>
            <div style={{ fontSize: 14, fontWeight: 700, marginTop: 12, color: 'var(--text-primary)' }}>{mod.title}</div>
          </div>
        </>
      ) : (
        <>
          <div style={{ fontSize: 48, marginBottom: 14, opacity: 0.4 }}>📜</div>
          <div style={{ fontSize: 15, color: 'var(--text-primary)', fontWeight: 700 }}>Belum Ada Sertifikat</div>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 8, lineHeight: 1.5, maxWidth: 260, margin: '10px auto 0' }}>
            Selesaikan kuis di tab <strong style={{ color: 'var(--accent)' }}>Kuis</strong> dengan nilai ≥80% untuk mendapatkan sertifikat.
          </p>
          {sc !== undefined && sc < 80 && (
            <div style={{ marginTop: 16, fontSize: 13, color: 'var(--danger)', fontWeight: 600 }}>
              Nilai terakhir: {sc}% — Belum lulus
            </div>
          )}
        </>
      )}
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// MODULE CARD
// ─────────────────────────────────────────────────────────────────────────────

const ModuleCard = React.memo(({ mod, highlighted, onClick }: {
  mod: ModuleData; highlighted: boolean; onClick: () => void;
}) => {
  const { scores } = useAppContext();
  const c    = COLOR_MAP[mod.color];
  const sc   = scores[mod.id];
  const done = sc !== undefined && sc >= 80;

  return (
    <div onClick={onClick} className="clickable-card" style={{
      background:  highlighted ? c.bg : 'var(--surface)',
      border:     `1px solid ${highlighted ? c.glow + '55' : 'var(--border)'}`,
      borderRadius: 'var(--radius-lg)', padding: '16px',
      cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
      height: '100%', boxShadow: highlighted ? `0 4px 18px ${c.glow}20` : 'none',
    }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: 9.5, color: done ? 'var(--success)' : 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.5px' }}>
            ELEMENT {mod.id}
          </span>
          <span style={{ fontSize: 11, fontWeight: 700, color: done ? 'var(--success)' : 'var(--text-secondary)' }}>
            {done ? '✓ Lulus' : sc !== undefined ? `${sc}%` : ''}
          </span>
        </div>
        <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', margin: '4px 0 6px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="icon-wrapper" style={{ fontSize: 22 }}>{mod.icon}</span>
          {mod.title}
        </div>
        <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.4, margin: 0 }}>{mod.sub}</p>
      </div>
      <div style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{
          fontSize: 10.5, padding: '4px 10px', borderRadius: 20,
          background: done ? 'rgba(34,197,94,0.12)' : 'var(--surface-tertiary)',
          color: done ? 'var(--success)' : 'var(--text-secondary)',
          border: `0.5px solid ${done ? 'rgba(34,197,94,0.3)' : 'var(--border)'}`, fontWeight: 500,
        }}>
          {done ? 'Selesai' : sc !== undefined ? 'Dikerjakan' : 'Belum mulai'}
        </span>
        {highlighted && <span style={{ fontSize: 10.5, color: c.badge, fontWeight: 700 }}>★ Fokus</span>}
      </div>
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// MODULE MODAL
// ─────────────────────────────────────────────────────────────────────────────

const TABS_CONFIG: { key: TabKey; label: string; icon: string }[] = [
  { key: 'refrensi',   label: 'Referensi',   icon: '📄' },
  { key: 'ringkasan',  label: 'Ringkasan',   icon: '📝' },
  { key: 'checklist',  label: 'Check Sheet', icon: '✅' },
  { key: 'quiz',       label: 'Kuis',        icon: '🧠' },
  { key: 'glossary',   label: 'Glosarium',   icon: '📖' },
  { key: 'sertifikat', label: 'Sertifikat',  icon: '🏆' },
];

function ModuleModal({ mod, onClose }: { mod: ModuleData; onClose: () => void }) {
  const [tab, setTab] = useState<TabKey>('refrensi');
  const c = COLOR_MAP[mod.color];
  const { scores } = useAppContext();

  const tabContent = useMemo(() => {
    switch (tab) {
      case 'refrensi':   return <RefrensiTab   mod={mod} />;
      case 'ringkasan':  return <RingkasanTab  mod={mod} />;
      case 'checklist':  return <ChecklistTab  mod={mod} />;
      case 'quiz':       return <QuizTab       mod={mod} />;
      case 'glossary':   return <GlossaryTab   mod={mod} />;
      case 'sertifikat': return <SertifikatTab mod={mod} />;
      default:           return null;
    }
  }, [tab, mod]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-drag-handle" />

        {/* Header */}
        <div style={{
          padding: '10px 16px 10px', borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', gap: 10,
          position: 'sticky', top: 0, background: 'var(--surface)', zIndex: 10,
        }}>
          <div className="icon-wrapper" style={{
            width: 38, height: 38, borderRadius: 10,
            background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, border: `1px solid ${c.glow}40`,
          }}>{mod.icon}</div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: 14, fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              E{mod.id}: {mod.title}
            </h2>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '2px 0 0' }}>{mod.sub}</p>
          </div>
          <button onClick={onClose} style={{
            background: 'var(--surface-tertiary)', border: '1px solid var(--border)',
            borderRadius: '50%', width: 32, height: 32, fontSize: 18,
            cursor: 'pointer', color: 'var(--text-secondary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>×</button>
        </div>

        {/* Tabs */}
        <div style={{
          borderBottom: '1px solid var(--border)', background: 'var(--surface)',
          position: 'sticky', top: 60, zIndex: 9, padding: '0 10px',
        }}>
          <div className="scroll-x-container" style={{ paddingBottom: 0 }}>
            {TABS_CONFIG.map(t => {
              const isCert = t.key === 'sertifikat';
              const passed = isCert && scores[mod.id] !== undefined && scores[mod.id] >= 80;
              const active = tab === t.key;
              return (
                <button key={t.key} onClick={() => setTab(t.key)} style={{
                  fontSize: 12.5, padding: '11px 12px',
                  border: 'none', background: 'none', cursor: 'pointer',
                  color: active ? c.badge : 'var(--text-muted)',
                  fontWeight: active ? '700' : '500',
                  borderBottom: `2.5px solid ${active ? c.badge : 'transparent'}`,
                  transition: 'all .12s ease', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 5,
                }}>
                  <span style={{ fontSize: 11 }}>{t.icon}</span>
                  {t.label}
                  {passed ? ' ✓' : ''}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '16px', flexGrow: 1, overflowY: 'auto', background: 'var(--surface)' }}>
          {tabContent}
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GLOBAL GLOSSARY
// ─────────────────────────────────────────────────────────────────────────────

function GlobalGlossary({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('');
  const glossaryEntries = useMemo(() => {
    const map = new Map<string, { value: string; source: string }>();
    MODULES.forEach(m => {
      Object.entries(m.glossary).forEach(([k, v]) => {
        if (!map.has(k)) map.set(k, { value: v, source: m.title });
      });
    });
    return Array.from(map.entries());
  }, []);

  const filtered = useMemo(() => {
    if (!q) return glossaryEntries;
    const lq = q.toLowerCase();
    return glossaryEntries.filter(([k, { value }]) => k.toLowerCase().includes(lq) || value.toLowerCase().includes(lq));
  }, [q, glossaryEntries]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ height: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div className="modal-drag-handle" />
        <div style={{
          padding: '10px 16px', borderBottom: '1px solid var(--border)',
          position: 'sticky', top: 0, background: 'var(--surface)',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 20 }}>📖</span>
          <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', flex: 1, margin: 0 }}>
            Glosarium PMMS
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 400, marginLeft: 6 }}>({filtered.length} istilah)</span>
          </h2>
          <button onClick={onClose} style={{
            background: 'var(--surface-tertiary)', border: '1px solid var(--border)',
            borderRadius: '50%', width: 32, height: 32, fontSize: 18,
            cursor: 'pointer', color: 'var(--text-secondary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>×</button>
        </div>
        <div style={{ padding: '14px 16px', flexGrow: 1, overflowY: 'auto', background: 'var(--surface)' }}>
          <div style={{ position: 'relative', marginBottom: 14 }}>
            <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14 }}>🔍</span>
            <input
              placeholder="Cari istilah global..."
              value={q}
              onChange={e => setQ(e.target.value)}
              style={{
                width: '100%', padding: '12px 14px 12px 38px', fontSize: 14,
                borderRadius: 40, border: '1px solid var(--border)',
                background: 'var(--surface-secondary)', color: 'var(--text-primary)', outline: 'none',
              }}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filtered.map(([k, { value, source }]) => (
              <div key={k} style={{ padding: '13px 14px', borderRadius: 'var(--radius-md)', background: 'var(--surface-secondary)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent)', fontFamily: 'monospace', letterSpacing: '0.4px' }}>
                    {k.replace(/_/g, ' ')}
                  </span>
                  <span style={{
                    fontSize: 9, color: 'var(--accent)', background: 'var(--accent-glow)',
                    padding: '2px 6px', borderRadius: 4, fontWeight: 700,
                    border: '0.5px solid rgba(79,142,247,0.25)', letterSpacing: '0.3px',
                  }}>
                    E{MODULES.find(m => m.title === source)?.id}
                  </span>
                </div>
                <span style={{ fontSize: 12.5, color: 'var(--text-secondary)', lineHeight: 1.5, display: 'block', marginTop: 5 }}>{value}</span>
              </div>
            ))}
            {filtered.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, padding: 32 }}>Tidak ada istilah yang cocok.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CONTEXT
// ─────────────────────────────────────────────────────────────────────────────

interface AppContextType {
  scores:          Record<number, number>;
  setScore:        (id: number, score: number) => void;
  role:            Role;
  setRole:         (role: Role) => void;
  checklistStates: Record<number, boolean[]>;
  setChecklistState: (modId: number, checked: boolean[]) => void;
}
const AppContext = createContext<AppContextType | undefined>(undefined);
function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within an AppProvider');
  return ctx;
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────────────────────

export default function PMMSApp() {
  const [scores, setScores] = useState<Record<number, number>>(
    () => JSON.parse(localStorage.getItem('pmm_scores') || '{}')
  );
  const [role, setRole] = useState<Role>(
    () => (localStorage.getItem('pmm_role') as Role) || 'all'
  );
  const [checklistStates, setChecklistStates] = useState<Record<number, boolean[]>>(
    () => JSON.parse(localStorage.getItem('pmm_checklist') || '{}')
  );
  const [search, setSearch]           = useState('');
  const [selectedMod, setSelectedMod] = useState<ModuleData | null>(null);
  const [showGlossary, setShowGlossary] = useState(false);

  // Viewport lock
  useEffect(() => {
    let meta = document.querySelector('meta[name="viewport"]');
    if (!meta) { meta = document.createElement('meta'); meta.setAttribute('name', 'viewport'); document.head.appendChild(meta); }
    meta.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, shrink-to-fit=no');
    const handleTouchMove  = (e: TouchEvent)  => { if (e.touches.length > 1) e.preventDefault(); };
    const handleGestureStart = (e: Event)     => { e.preventDefault(); };
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('gesturestart', handleGestureStart);
    return () => {
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('gesturestart', handleGestureStart);
    };
  }, []);

  // Inject CSS once
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = GLOBAL_CSS;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  // Saran 4: Debounce localStorage writes
  const debouncedSaveScores = useMemo(() => {
    let timer: ReturnType<typeof setTimeout>;
    return (data: Record<number, number>) => {
      clearTimeout(timer);
      timer = setTimeout(() => localStorage.setItem('pmm_scores', JSON.stringify(data)), 300);
    };
  }, []);

  const debouncedSaveChecklist = useMemo(() => {
    let timer: ReturnType<typeof setTimeout>;
    return (data: Record<number, boolean[]>) => {
      clearTimeout(timer);
      timer = setTimeout(() => localStorage.setItem('pmm_checklist', JSON.stringify(data)), 300);
    };
  }, []);

  const setScore = useCallback((id: number, score: number) => {
    setScores(prev => {
      const n = { ...prev, [id]: score };
      debouncedSaveScores(n);
      return n;
    });
  }, [debouncedSaveScores]);

  const setRoleAndStore = useCallback((newRole: Role) => {
    setRole(newRole);
    localStorage.setItem('pmm_role', newRole);
  }, []);

  const setChecklistState = useCallback((modId: number, checked: boolean[]) => {
    setChecklistStates(prev => {
      const n = { ...prev, [modId]: checked };
      debouncedSaveChecklist(n);
      return n;
    });
  }, [debouncedSaveChecklist]);

  const contextValue = useMemo(() => ({
    scores, setScore, role, setRole: setRoleAndStore, checklistStates, setChecklistState,
  }), [scores, role, checklistStates]);

  // Stats
  const scoreValues  = Object.values(scores);
  const attempted    = scoreValues.length;
  const completed    = scoreValues.filter(s => s >= 80).length;
  const averageScore = attempted ? Math.round(scoreValues.reduce((a, b) => a + b, 0) / attempted) : 0;
  const highestScore = attempted ? Math.max(...scoreValues) : 0;
  const lowestScore  = attempted ? Math.min(...scoreValues) : 0;
  const certRate     = Math.round((completed / 15) * 100);

  const filteredModules = useMemo(() => {
    const lower = search.toLowerCase();
    return MODULES.filter(m => m.title.toLowerCase().includes(lower) || m.sub.toLowerCase().includes(lower));
  }, [search]);

  const isHighlighted = (m: ModuleData) => role !== 'all' && m.roles.includes(role);

  const StatCard = ({ value, label, color }: { value: string | number; label: string; color?: string }) => (
    <div className="stat-card" style={{
      background: 'var(--surface)', borderRadius: 'var(--radius-md)', padding: '12px 10px',
      textAlign: 'center', border: '1px solid var(--border)',
    }}>
      <div style={{ fontSize: 20, fontWeight: 800, color: color || 'var(--accent)', lineHeight: 1.1 }}>{value}</div>
      <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, fontWeight: 500, letterSpacing: '0.2px' }}>{label}</div>
    </div>
  );

  return (
    <AppContext.Provider value={contextValue}>
      {/* Portrait Warning */}
      <div className="portrait-warning">
        <span style={{ fontSize: 44, marginBottom: 12 }}>📱</span>
        <h3 style={{ fontSize: 16, fontWeight: 700, margin: '0 0 8px 0' }}>Saran Mode Potret</h3>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
          Putar smartphone ke orientasi Potret untuk kenyamanan membaca terbaik.
        </p>
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '12px' }}>

        {/* ── HEADER ── */}
        <div style={{
          background: 'var(--surface)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-xl)', padding: '16px', marginBottom: 12,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="icon-wrapper" style={{
                width: 46, height: 46, borderRadius: 14,
                background: 'linear-gradient(135deg, #1A3A6A, #2D1A4A)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, border: '1px solid rgba(79,142,247,0.3)',
                boxShadow: '0 4px 12px rgba(79,142,247,0.18)',
              }}>⚙️</div>
              <div>
                <h1 style={{
                  fontSize: 19, fontWeight: 800, margin: 0,
                  background: 'linear-gradient(135deg, #E8E8FF, #A5B4FC)',
                  WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
                  letterSpacing: '-0.3px',
                }}>PMMS 2025</h1>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', margin: '1px 0 0', letterSpacing: '0.3px' }}>
                  LMS · Plant Division Pama-VIPO · 15 Elemen
                </p>
              </div>
            </div>
          </div>

          {/* Search + Glossary */}
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 14, pointerEvents: 'none' }}>🔍</span>
              <input
                type="text"
                placeholder="Cari modul..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width: '100%', padding: '10px 14px 10px 38px', fontSize: 16,
                  borderRadius: 40, border: '1px solid var(--border)',
                  background: 'var(--surface-secondary)', color: 'var(--text-primary)', outline: 'none',
                }}
              />
            </div>
            <button
              onClick={() => setShowGlossary(true)}
              style={{
                padding: '10px 16px', background: 'var(--surface-secondary)',
                border: '1px solid var(--border)', borderRadius: 40,
                cursor: 'pointer', color: 'var(--text-secondary)',
                fontWeight: 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0,
              }}
            >
              <span>📖</span>
              <span style={{ display: 'none' }}>Glosarium</span>
            </button>
          </div>

          {/* Role filter */}
          <div style={{ marginTop: 12, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.4px' }}>FILTER</span>
              <div className="scroll-x-container" style={{ margin: 0, paddingBottom: 0 }}>
                {(Object.keys(ROLE_LABELS) as Role[]).map(r => (
                  <button
                    key={r}
                    onClick={() => setRoleAndStore(r)}
                    style={{
                      fontSize: 12, padding: '7px 16px', borderRadius: 40,
                      border: `1px solid ${role === r ? 'var(--accent)' : 'var(--border)'}`,
                      background: role === r ? 'var(--accent)' : 'var(--surface-secondary)',
                      color: role === r ? '#fff' : 'var(--text-secondary)',
                      cursor: 'pointer', fontWeight: role === r ? 700 : 500, flexShrink: 0,
                      boxShadow: role === r ? '0 2px 10px rgba(79,142,247,0.3)' : 'none',
                    }}
                  >
                    {ROLE_LABELS[r]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── STATS GRID ── */}
        <div className="stats-grid" style={{ marginBottom: 12 }}>
          <StatCard value={15}           label="Total Modul" />
          <StatCard value={attempted}    label="Dikerjakan" />
          <StatCard value={`${averageScore}%`} label="Rerata Nilai" />
          <StatCard value={`${certRate}%`}  label="Sertifikat" color={certRate === 100 ? 'var(--success)' : 'var(--accent)'} />
          <StatCard value={`${highestScore}%`} label="Tertinggi"  color="var(--success)" />
          <StatCard value={`${lowestScore}%`}  label="Terendah"   color={lowestScore > 0 && lowestScore < 80 ? 'var(--danger)' : 'var(--accent)'} />
        </div>

        {/* ── PROGRESS BAR ── */}
        <div style={{
          background: 'var(--surface)', borderRadius: 'var(--radius-lg)',
          padding: '13px 16px', marginBottom: 12, border: '1px solid var(--border)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 8, color: 'var(--text-secondary)' }}>
            <span>🚀 Progress Sertifikasi</span>
            <span style={{ fontWeight: 600, color: certRate === 100 ? 'var(--success)' : 'var(--text-primary)' }}>
              {completed}/15 Lulus ({certRate}%)
            </span>
          </div>
          <div style={{ height: 5, background: 'var(--surface-tertiary)', borderRadius: 10, overflow: 'hidden' }}>
            <div className="progress-bar-active" style={{
              width: `${certRate}%`, height: '100%', borderRadius: 10,
              transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
            }} />
          </div>
        </div>

        {/* ── MODULE GRID ── */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: 10, padding: '0 2px',
        }}>
          <h3 style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.8px', margin: 0, color: 'var(--text-muted)', fontWeight: 700 }}>
            📚 15 Elemen PMMS 2025
          </h3>
          {search && (
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{filteredModules.length} ditemukan</span>
          )}
        </div>

        <div className="grid-container">
          {filteredModules.map(m => (
            <ModuleCard key={m.id} mod={m} highlighted={isHighlighted(m)} onClick={() => setSelectedMod(m)} />
          ))}
          {filteredModules.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: 14 }}>
              Modul "{search}" tidak ditemukan.
            </div>
          )}
        </div>

        <p style={{ fontSize: 10.5, textAlign: 'center', marginTop: 28, color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Sumber: PMMS_2025.pdf · PAMA Maintenance Management System
        </p>
      </div>

      {selectedMod  && <ModuleModal mod={selectedMod} onClose={() => setSelectedMod(null)} />}
      {showGlossary && <GlobalGlossary onClose={() => setShowGlossary(false)} />}
    </AppContext.Provider>
  );
}