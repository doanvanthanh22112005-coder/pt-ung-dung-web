/* =========================================================
   main.js - phần JavaScript dùng chung cho cả năm trang
   Sinh viên: Đoàn Văn Thành - MSSV 233148201127 - Lớp CNTT3.K24
   ---------------------------------------------------------
   1. Kho lưu: đọc và ghi localStorage an toàn
   2. Công tắc Giấy / Bảng
   3. Nút "Mục lục" trên điện thoại
   4. Dòng thứ ngày viết ở đầu trang vở
   5. Tính số năm từ một mốc ngày (tuổi của trường)
   ========================================================= */


/* ---------- 1. KHO LƯU ----------
   Các trang khác (Thể thao, Liên hệ) cũng cần lưu dữ liệu, nên gom
   việc đọc và ghi localStorage vào một chỗ. Dữ liệu được đổi sang
   chuỗi JSON trước khi lưu. */

var KhoLuu = {
  doc: function (khoa, macDinh) {
    try {
      var chuoi = localStorage.getItem(khoa);
      return chuoi === null ? macDinh : JSON.parse(chuoi);
    } catch (loi) {
      return macDinh;
    }
  },

  ghi: function (khoa, giaTri) {
    try {
      localStorage.setItem(khoa, JSON.stringify(giaTri));
      return true;
    } catch (loi) {
      return false;
    }
  },

  xoa: function (khoa) {
    try {
      localStorage.removeItem(khoa);
    } catch (loi) {
      // Không xóa được thì bỏ qua
    }
  }
};


/* ---------- 2. CÔNG TẮC GIẤY / BẢNG ---------- */

function datCheDo(cheDo) {
  // Thuộc tính data-che-do trên thẻ <html> quyết định bộ màu trong CSS
  document.documentElement.setAttribute("data-che-do", cheDo);

  // Cập nhật trạng thái "đang bấm" của hai nút
  var cacNut = document.querySelectorAll(".che-do button");
  cacNut.forEach(function (nut) {
    var dangChon = nut.getAttribute("data-che-do") === cheDo;
    nut.setAttribute("aria-pressed", dangChon ? "true" : "false");
  });
}

function khoiTaoCheDo() {
  var hienTai = document.documentElement.getAttribute("data-che-do") || "giay";
  datCheDo(hienTai);

  document.querySelectorAll(".che-do button").forEach(function (nut) {
    nut.addEventListener("click", function () {
      var cheDo = nut.getAttribute("data-che-do");
      datCheDo(cheDo);

      // che-do.js đọc giá trị này dạng chuỗi thường nên không dùng JSON
      try {
        localStorage.setItem("che-do", cheDo);
      } catch (loi) {
        // Không lưu được thì chế độ chỉ có tác dụng trong lần xem này
      }
    });
  });
}


/* ---------- 3. NÚT "MỤC LỤC" TRÊN ĐIỆN THOẠI ---------- */

function khoiTaoMucLuc() {
  var nut = document.querySelector(".nut-muc-luc");
  var mucLuc = document.getElementById("muc-luc");
  if (!nut || !mucLuc) {
    return;
  }

  function dong() {
    mucLuc.classList.remove("dang-mo");
    nut.setAttribute("aria-expanded", "false");
  }

  nut.addEventListener("click", function () {
    var dangMo = mucLuc.classList.toggle("dang-mo");
    nut.setAttribute("aria-expanded", dangMo ? "true" : "false");
  });

  // Bấm phím Esc để đóng mục lục
  document.addEventListener("keydown", function (suKien) {
    if (suKien.key === "Escape" && mucLuc.classList.contains("dang-mo")) {
      dong();
      nut.focus();
    }
  });
}


/* ---------- 4. DÒNG THỨ NGÀY ----------
   Học sinh thường ghi "Thứ ..., ngày ... tháng ... năm ..." ở đầu
   trang vở. Trang web làm giống vậy với ngày hôm nay. */

function vietThuNgay(ngay) {
  // getDay() trả về 0 là Chủ nhật, 1 là Thứ hai, ..., 6 là Thứ bảy
  var tenThu = [
    "Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư",
    "Thứ năm", "Thứ sáu", "Thứ bảy"
  ];
  return tenThu[ngay.getDay()] +
    ", ngày " + ngay.getDate() +
    " tháng " + (ngay.getMonth() + 1) +
    " năm " + ngay.getFullYear();
}

function khoiTaoThuNgay() {
  var homNay = new Date();

  document.querySelectorAll("[data-hom-nay]").forEach(function (the) {
    the.textContent = vietThuNgay(homNay);

    // Thuộc tính datetime dạng 2026-12-07 để máy đọc được
    var thang = String(homNay.getMonth() + 1).padStart(2, "0");
    var ngay = String(homNay.getDate()).padStart(2, "0");
    the.setAttribute("datetime", homNay.getFullYear() + "-" + thang + "-" + ngay);
  });
}


/* ---------- 5. TÍNH SỐ NĂM TỪ MỘT MỐC NGÀY ----------
   Ví dụ: <span data-so-nam="1999-09-03">27</span>
   Con số trong thẻ được tính lại theo ngày hôm nay. */

function tinhSoNam(chuoiNgay, homNay) {
  var phan = chuoiNgay.split("-");
  var nam = Number(phan[0]);
  var thang = Number(phan[1]);
  var ngay = Number(phan[2]);

  var soNam = homNay.getFullYear() - nam;

  // Chưa tới ngày kỷ niệm trong năm nay thì trừ đi một
  var chuaToi = homNay.getMonth() + 1 < thang ||
    (homNay.getMonth() + 1 === thang && homNay.getDate() < ngay);
  if (chuaToi) {
    soNam = soNam - 1;
  }

  return soNam;
}

function khoiTaoSoNam() {
  var homNay = new Date();

  document.querySelectorAll("[data-so-nam]").forEach(function (the) {
    var soNam = tinhSoNam(the.getAttribute("data-so-nam"), homNay);
    if (!isNaN(soNam) && soNam >= 0) {
      the.textContent = soNam;
    }
  });
}


/* ---------- CHẠY KHI TRANG ĐÃ TẢI XONG ---------- */

document.addEventListener("DOMContentLoaded", function () {
  khoiTaoCheDo();
  khoiTaoMucLuc();
  khoiTaoThuNgay();
  khoiTaoSoNam();
});
