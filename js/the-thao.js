/* =========================================================
   the-thao.js - chỉ dùng cho trang Thể thao
   Thời khóa biểu vận động: người xem nhập số phút mỗi ngày,
   trang cộng lại, so với mức 150 phút mỗi tuần và lưu vào trình duyệt.
   Tệp này dùng đối tượng KhoLuu khai báo trong main.js.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  var KHOA_LUU = "tkb-van-dong";   // tên khóa trong localStorage
  var MUC_TIEU = 150;              // phút mỗi tuần, theo khuyến nghị
  var MUC_TREN = 300;

  var khung = document.getElementById("tkb");
  if (!khung) {
    return;
  }

  var cacO = khung.querySelectorAll('input[type="number"]');
  var oTong = document.getElementById("tong-phut");
  var thanh = document.getElementById("thanh-tien-do");
  var oNhanXet = document.getElementById("nhan-xet");
  var nutXoa = document.getElementById("xoa-tkb");

  /* Đổi giá trị trong ô thành một số phút hợp lệ (0 đến 600) */
  function docSoPhut(o) {
    var so = Math.round(Number(o.value));
    if (isNaN(so) || so < 0) {
      return 0;
    }
    return Math.min(so, 600);
  }

  /* Chọn câu nhận xét theo tổng số phút */
  function vietNhanXet(tong) {
    if (tong === 0) {
      return "Chưa có phút nào. Điền thử một ngày xem.";
    }
    if (tong < MUC_TIEU / 2) {
      return "Mới được " + tong + " phút. Còn " + (MUC_TIEU - tong) +
        " phút nữa là tới mức 150.";
    }
    if (tong < MUC_TIEU) {
      return "Được hơn nửa đường rồi. Còn " + (MUC_TIEU - tong) +
        " phút nữa.";
    }
    if (tong <= MUC_TREN) {
      return "Đủ mức khuyến nghị rồi: tuần này bạn vận động " + tong +
        " phút.";
    }
    return "Tuần này tới " + tong + " phút, vượt cả mức 300. " +
      "Nhớ để cơ thể nghỉ nữa nhé.";
  }

  /* Tính lại tổng, vẽ lại thanh tiến độ và câu nhận xét */
  function capNhat() {
    var tong = 0;
    var soPhut = [];

    cacO.forEach(function (o) {
      var phut = docSoPhut(o);
      soPhut.push(phut);
      tong = tong + phut;
    });

    oTong.textContent = tong;

    // Thanh tiến độ đầy khi đạt mức 150, vượt mức thì vẫn chỉ đầy
    thanh.value = Math.min(tong, MUC_TIEU);
    thanh.textContent = tong + " trên " + MUC_TIEU + " phút";

    oNhanXet.textContent = vietNhanXet(tong);

    return soPhut;
  }

  /* Nạp số liệu đã lưu từ lần trước (nếu có) */
  var daLuu = KhoLuu.doc(KHOA_LUU, []);
  if (Array.isArray(daLuu)) {
    cacO.forEach(function (o, viTri) {
      var phut = Number(daLuu[viTri]);
      if (phut > 0) {
        o.value = phut;
      }
    });
  }
  capNhat();

  /* Mỗi lần gõ số: tính lại và lưu ngay */
  cacO.forEach(function (o) {
    o.addEventListener("input", function () {
      var soPhut = capNhat();
      KhoLuu.ghi(KHOA_LUU, soPhut);
    });
  });

  nutXoa.addEventListener("click", function () {
    cacO.forEach(function (o) {
      o.value = "";
    });
    KhoLuu.xoa(KHOA_LUU);
    capNhat();
    cacO[0].focus();
  });
});
