
// ==========================================
// GOC NHIN DU LIEU - JAVASCRIPT
// ==========================================

// Định dạng số theo Việt Nam
const fmt = n => Number(n).toLocaleString('vi-VN', {
  maximumFractionDigits: 2
});


// Đọc dữ liệu CSV
const readCSV = async (path, header = true) => {

  const r = await fetch(path);

  if (!r.ok) {
    throw new Error('Không thể tải ' + path);
  }

  const t = await r.text();

  return t.trim().split(/\r?\n/).map(x =>
    x.split(',').map(v => v.trim())
  ).map((row, i) =>
    header && i === 0 ? row : row.map(Number)
  );

};


// ==========================================
// 1. DASHBOARD ABC-27
// ==========================================

let stockRows = [];
let stockChart;


// Cấu hình biểu đồ
const chartDefaults = {

  responsive: true,

  maintainAspectRatio: false,

  interaction: {
    mode: 'index',
    intersect: false
  },

  plugins: {

    legend: {
      display: false
    },

    tooltip: {
      backgroundColor: '#17264c',
      padding: 11,

      titleFont: {
        family: 'Be Vietnam Pro'
      },

      bodyFont: {
        family: 'Be Vietnam Pro'
      }

    }

  },

  scales: {

    x: {
      grid: {
        display: false
      },

      ticks: {
        color: '#8a96ad',
        maxTicksLimit: 9,
        font: {
          size: 9
        }
      }
    },

    y: {
      grid: {
        color: '#edf0f6'
      },

      ticks: {
        color: '#8a96ad',
        font: {
          size: 9
        }
      }
    }

  }

};


// Tính đường trung bình động MA
function movingAverage(a, n) {

  return a.map((_, i) => {

    if (i < n - 1) {
      return null;
    }

    return a.slice(i - n + 1, i + 1)
      .reduce((s, v) => s + v, 0) / n;

  });

}


// Hiển thị dashboard
function renderStock() {

  const col = Number(
    document.getElementById('stockColumn').value
  );

  const period = Number(
    document.getElementById('maPeriod').value
  );

  const values = stockRows.map(r => r[col]);

  const labels = values.map((_, i) => i + 1);

  const first = values[0];
  const last = values.at(-1);

  const max = Math.max(...values);
  const min = Math.min(...values);

  const change = (last / first - 1) * 100;


  // Cập nhật thống kê
  document.getElementById('lastPrice').textContent = fmt(last);

  document.getElementById('maxPrice').textContent = fmt(max);

  document.getElementById('minPrice').textContent = fmt(min);


  const ch = document.getElementById('changePrice');

  ch.textContent =
    (change > 0 ? '+' : '') +
    change.toLocaleString('vi-VN', {
      maximumFractionDigits: 1
    }) + '%';

  ch.style.color = change < 0 ? '#d46b78' : '#218e78';


  // Vẽ biểu đồ
  const ctx = document.getElementById('stockChart');

  if (stockChart) {
    stockChart.destroy();
  }

  stockChart = new Chart(ctx, {

    type: 'line',

    data: {

      labels,

      datasets: [

        {
          label: 'Giá',

          data: values,

          borderColor: '#5e7de7',

          backgroundColor: 'rgba(94,125,231,.10)',

          borderWidth: 2,

          pointRadius: 0,

          fill: true,

          tension: .22
        },

        {
          label: 'MA' + period,

          data: movingAverage(values, period),

          borderColor: '#e5a45f',

          borderWidth: 1.7,

          pointRadius: 0,

          tension: .2,

          spanGaps: false
        }

      ]

    },

    options: {

      ...chartDefaults,

      scales: {

        ...chartDefaults.scales,

        y: {

          ...chartDefaults.scales.y,

          ticks: {

            ...chartDefaults.scales.y.ticks,

            callback: v => fmt(v)

          }

        }

      }

    }

  });


  // Hiển thị 8 phiên cuối trong bảng
  const body = document.getElementById('stockTable');

  body.innerHTML = '';

  stockRows.slice(-8).forEach((r, i) => {

    const tr = document.createElement('tr');

    tr.innerHTML = `
      <td>${stockRows.length - 7 + i}</td>
      ${r.map(v => `<td>${fmt(v)}</td>`).join('')}
    `;

    body.appendChild(tr);

  });

}


// ==========================================
// 2. BIỂU ĐỒ GDP VÀ LẠM PHÁT
// ==========================================

async function loadEconomy() {

  const [gdp, inf] = await Promise.all([

    readCSV('data/vietnam_gdp_growth.csv'),

    readCSV('data/vietnam_inflation.csv')

  ]);


  const g = gdp.slice(1);

  const f = inf.slice(1);


  // Ghép dữ liệu theo năm
  const im = new Map(
    f.map(r => [r[0], r[1]])
  );


  const joined = g.filter(r => im.has(r[0]));

  const labels = joined.map(r => r[0]);


  // Vẽ biểu đồ
  new Chart(
    document.getElementById('economyChart'),
    {

      type: 'line',

      data: {

        labels,

        datasets: [

          {

            label: 'Tăng trưởng GDP (%)',

            data: joined.map(r => r[1]),

            borderColor: '#5d7ee7',

            backgroundColor: '#5d7ee7',

            pointRadius: 2.5,

            borderWidth: 2,

            tension: .25,

            yAxisID: 'y'

          },

          {

            label: 'Lạm phát (%)',

            data: joined.map(r => im.get(r[0])),

            borderColor: '#e7a15d',

            backgroundColor: '#e7a15d',

            pointRadius: 2.5,

            borderWidth: 2,

            tension: .25,

            yAxisID: 'y1'

          }

        ]

      },

      options: {

        ...chartDefaults,

        plugins: {

          ...chartDefaults.plugins,

          legend: {

            display: true,

            position: 'bottom',

            labels: {

              usePointStyle: true,

              boxWidth: 7,

              font: {
                size: 9,
                family: 'Be Vietnam Pro'
              }

            }

          }

        },

        scales: {

          x: chartDefaults.scales.x,

          y: {

            ...chartDefaults.scales.y,

            title: {
              display: true,
              text: 'GDP (%)'
            }

          },

          y1: {

            position: 'right',

            grid: {
              display: false
            },

            ticks: {
              color: '#8a96ad',
              font: {
                size: 9
              }
            },

            title: {
              display: true,
              text: 'Lạm phát (%)'
            }

          }

        }

      }

    }

  );

}


// ==========================================
// 3. MÁY TÍNH BMI VÀ CHOLESTEROL
// ==========================================

function calculate() {

  const h = Number(
    document.getElementById('height').value
  );

  const w = Number(
    document.getElementById('weight').value
  );

  const age = Number(
    document.getElementById('age').value
  );


  // Kiểm tra dữ liệu
  if (
    !h || !w || !age ||
    h < 100 || w < 20 || age < 1
  ) {

    document.getElementById('calcNote').textContent =
      'Vui lòng nhập chiều cao, cân nặng và tuổi hợp lệ.';

    return;

  }


  // Tính BMI
  const bmi = w / ((h / 100) ** 2);


  // Mô hình hồi quy hai biến
  const chol =
    .4555 + .0541 * age + .0334 * bmi;


  // Phân loại BMI
  let label;

  if (bmi < 18.5) {
    label = 'Thiếu cân';
  }

  else if (bmi < 25) {
    label = 'Bình thường';
  }

  else if (bmi < 30) {
    label = 'Thừa cân';
  }

  else if (bmi < 35) {
    label = 'Béo phì độ I';
  }

  else if (bmi < 40) {
    label = 'Béo phì độ II';
  }

  else {
    label = 'Béo phì độ III';
  }


  // Hiển thị kết quả
  document.getElementById('bmiResult').textContent =
    bmi.toFixed(2).replace('.', ',');

  document.getElementById('bmiClass').textContent =
    label;

  document.getElementById('cholResult').textContent =
    chol.toFixed(2).replace('.', ',');


  // Cảnh báo ngoại suy
  const outside =
    age < 20 || age > 63 ||
    bmi < 19.8 || bmi > 26.7;


  document.getElementById('calcNote').textContent =

    outside

      ? 'Cảnh báo: đầu vào nằm ngoài khoảng dữ liệu huấn luyện (tuổi 20–63, BMI 19,8–26,7), dự đoán có thể kém tin cậy. Đây không phải chẩn đoán y khoa.'

      : 'Công thức theo mô hình báo cáo. Kết quả chỉ phục vụ minh họa học thuật, không phải chẩn đoán y khoa.';

}


// ==========================================
// 4. CÁC SỰ KIỆN TƯƠNG TÁC
// ==========================================


// Nút tính toán
document.getElementById('calculate')
  .addEventListener('click', calculate);


// Nhấn Enter để tính BMI
['height', 'weight', 'age'].forEach(id => {

  document.getElementById(id)
    .addEventListener('keydown', e => {

      if (e.key === 'Enter') {
        calculate();
      }

    });

});


// Chọn cột giá
document.getElementById('stockColumn')
  .addEventListener('change', renderStock);


// Chọn chu kỳ MA
document.getElementById('maPeriod')
  .addEventListener('change', renderStock);


// Menu điện thoại
document.getElementById('menuToggle')
  .addEventListener('click', () => {

    document.getElementById('nav')
      .classList.toggle('open');

  });


// Đóng menu sau khi chọn mục
document.querySelectorAll('#nav a').forEach(a => {

  a.addEventListener('click', () => {

    document.getElementById('nav')
      .classList.remove('open');

  });

});


// ==========================================
// 5. KHỞI CHẠY WEBSITE
// ==========================================

(async () => {

  try {

    // Đọc dữ liệu chứng khoán
    const raw = await readCSV(
      'data/abc-27.csv',
      false
    );

    stockRows = raw;

    renderStock();


    // Đọc dữ liệu kinh tế
    await loadEconomy();


    // Tính BMI lần đầu
    calculate();

  }

  catch (e) {

    console.error(e);

    document.querySelectorAll('.data-note')
      .forEach(p => {

        p.textContent =
          'Không tải được dữ liệu. Hãy chạy website qua GitHub Pages hoặc máy chủ local, không mở trực tiếp file index.html.';

      });

  }

})();
