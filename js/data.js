/* ============================================================
   Healthcare Integration Portal — Data extracted from official docs
   HIS-LIS Ver 2.3 | HIS-Blood Bank (NHM) V1.2 | HIS-RIS/PACS Ver 2.0
   No invented APIs or business rules.
   ============================================================ */

const PROJECTS = [
  {
    id: 'lis',
    title: 'HIS ↔ LIS (Laboratory Information System)',
    icon: 'fa-flask',
    color: 'info',
    description: 'Tích hợp HIS với hệ thống xét nghiệm. Giao thức Restful (JSON) + HL7 v2.5. Hỗ trợ chỉ định theo Số phiếu / Mã hồ sơ + ngày thực hiện, cập nhật trạng thái mẫu, trả kết quả text (ORU) và file PDF.',
    tech: ['REST JSON', 'HL7 v2.5', 'Bearer Auth', 'multipart/form-data'],
    status: 'Production',
    endpoints: 9,
    messages: ['OML^O21', 'ORU^R01', 'ACK', 'ADT^A08'],
    version: '2.3',
    date: '03/11/2025',
    mappings: ['Patient', 'Visit', 'Service', 'Sample', 'Result', 'Diagnosis', 'Status']
  },
  {
    id: 'blood',
    title: 'HIS ↔ Ngân hàng máu (Blood Bank / NHM)',
    icon: 'fa-tint',
    color: 'danger',
    description: 'Tích hợp HIS với Ngân hàng máu / Tủ máu. Quản lý dự trù chế phẩm máu, đổi trạng thái (Tạo mới → Đang thực hiện → Đã phát / Hủy duyệt), trả thông tin phát máu, upload phiếu truyền máu PDF, yêu cầu trả máu.',
    tech: ['REST JSON', 'Bearer Auth', 'form-data'],
    status: 'Production',
    endpoints: 13,
    messages: [],
    version: '1.2',
    date: '05/02/2026',
    mappings: ['Patient', 'Blood Product', 'Status', 'Result', 'PDF', 'Service']
  },
  {
    id: 'pacs',
    title: 'HIS ↔ RIS / PACS',
    icon: 'fa-x-ray',
    color: 'warning',
    description: 'Tích hợp HIS với RIS-PACS cho chẩn đoán hình ảnh. GET chỉ định (OMI^O23), hủy chỉ định, cập nhật kết quả text (ORU^R01) + PDF, link DICOM Viewer. Chuẩn HL7 v2.7.',
    tech: ['REST JSON', 'HL7 v2.7', 'Bearer Auth', 'multipart/form-data'],
    status: 'Production',
    endpoints: 6,
    messages: ['OMI^O23', 'ORU^R01', 'ADT^A08', 'ACK^O23'],
    version: '2.0',
    date: '20/11/2021',
    mappings: ['Patient', 'Visit', 'Service', 'Imaging', 'Result', 'PDF', 'Status', 'DICOM']
  }
];

const API_MODULES = {
  auth: {
    name: 'Authentication',
    icon: 'fa-key',
    apis: [
      {
        method: 'GET',
        path: '/api/his/v1/auth/login',
        url: 'http://HIS:PORT/api/his/v1/auth/login',
        desc: 'Login bằng username, password. Trả về Bearer access_token dùng cho các request tiếp theo.',
        auth: 'None',
        headers: { 'Content-type': 'application/json' },
        body: { taiKhoan: '', matKhau: '' },
        response: {
          code: 0,
          message: null,
          data: {
            soDienThoai: null,
            token_type: 'bearer',
            access_token: '...',
            nhanVienId: 3202,
            dsToaNhaId: []
          }
        },
        errorCodes: [
          { code: 0, msg: 'Thành công' },
          { code: 1003, msg: 'Tài khoản không tồn tại' },
          { code: 1004, msg: 'Mật khẩu không đúng' }
        ],
        source: 'Common (LIS / NHM / PACS)'
      }
    ]
  },
  lis: {
    name: 'Laboratory (LIS)',
    icon: 'fa-flask',
    apis: [
      {
        method: 'GET',
        path: '/api/his/v1/lis/chi-dinh',
        url: 'http://HIS:PORT/api/his/v1/lis/chi-dinh?soPhieu={Số phiếu} | ?maHoSo={Mã hồ sơ}&thoiGianThucHien={dd/MM/yyyy}',
        desc: 'GET chỉ định từ HIS theo Số phiếu hoặc Mã hồ sơ + ngày thực hiện. Trả bản tin HL7 OML. Param thanhToan=true/false/null.',
        auth: 'Bearer token',
        headers: { 'Content-type': 'application/json', 'Authorization': 'Bearer {token}' },
        query: ['soPhieu', 'maHoSo', 'thoiGianThucHien', 'thanhToan'],
        response: {
          code: 0,
          data: [{ orderCode: 123, data: 'Bản tin HL7 OML' }],
          comment: ''
        },
        errorCodes: [
          { code: 0, msg: 'Thành công' },
          { code: 8712, msg: 'Không tồn tại mã hồ sơ' },
          { code: 8713, msg: 'Không tồn tại XN có ngày thực hiện' }
        ],
        businessRules: [
          'Chỉ trả chỉ định trạng thái Chờ tiếp nhận / Từ chối mẫu',
          'thanhToan=true: dịch vụ đã thanh toán, KSK, thanh toán sau, nội trú',
          'thanhToan=false: chưa thanh toán'
        ],
        source: 'HIS-LIS Ver 2.3'
      },
      {
        method: 'POST',
        path: '/api/his/v1/lis/trang-thai',
        url: 'http://HIS:PORT/api/his/v1/lis/trang-thai',
        desc: 'Cập nhật trạng thái chỉ định từ LIS sang HIS (Chờ lấy mẫu / Đã lấy mẫu / Đã tiếp nhận / Hủy mẫu).',
        auth: 'Bearer token',
        headers: { 'Content-type': 'application/json', 'Authorization': 'Bearer {token}' },
        body: { data: 'Bản tin HL7 OML update trạng thái' },
        response: { code: 0, data: 'Bản tin HL7 ACK', comment: '' },
        businessRules: [
          'ORC-1 = OK → Chờ lấy mẫu',
          'ORC-1 = OR → Đã lấy mẫu',
          'ORC-1 = OE → Đã tiếp nhận mẫu',
          'ORC-1 = DC → Hủy mẫu / Từ chối mẫu'
        ],
        source: 'HIS-LIS Ver 2.3'
      },
      {
        method: 'POST',
        path: '/api/his/v1/lis/ket-qua',
        url: 'http://HIS:PORT/api/his/v1/lis/ket-qua',
        desc: 'Cập nhật kết quả text (HL7 ORU^R01) từ LIS sang HIS. Chỉ cho phép khi trạng thái = Đã lấy mẫu / Đã tiếp nhận / Đã có kết quả.',
        auth: 'Bearer token',
        headers: { 'Content-type': 'application/json', 'Authorization': 'Bearer {token}' },
        body: { data: 'Bản tin HL7 ORU' },
        response: { code: 0, data: 'Bản tin HL7 ACK', comment: '' },
        businessRules: [
          'HIS tự động cập nhật Trạng thái = Đã có kết quả',
          'Không cho cập nhật nếu Trạng thái = Chờ tiếp nhận / Chờ lấy mẫu / Hủy mẫu / Đã duyệt kết quả'
        ],
        source: 'HIS-LIS Ver 2.3'
      },
      {
        method: 'POST',
        path: '/api/his/v1/nb-ho-so/lis',
        url: 'http://HIS:PORT/api/his/v1/nb-ho-so/lis',
        desc: 'Gửi file Phiếu kết quả .pdf từ LIS sang HIS (multipart/form-data).',
        auth: 'Bearer token',
        headers: { 'Content-type': 'multipart/form-data', 'Authorization': 'Bearer {token}' },
        bodyForm: {
          maHoSo: 'string',
          maBaoCao: 'phieu_ket_qua_xn | HH | SH | VS | ...',
          soPhieu: 'string',
          taiKhoanThucHien: 'string',
          tenFile: 'SốPhiếu_TênFile_giờ.pdf',
          file: 'PDF file',
          thoiGianKetQua: 'date',
          thoiGianKy: 'date',
          trangThai: '0|10|20|50|60|100',
          loaiKy: '0|1',
          lanKy: 'number',
          lanKetQua: 'number'
        },
        response: { code: 0, message: '', data: {} },
        businessRules: [
          'Tên file theo quy tắc: Số phiếu_Tên file_giờ tạo file.pdf',
          '1 số phiếu nhiều lần → gửi nhiều file, HIS hiển thị tất cả'
        ],
        source: 'HIS-LIS Ver 2.3'
      },
      {
        method: 'GET',
        path: '/api/his/v1/lis/dm-dich-vu',
        url: 'http://HIS:PORT/api/his/v1/lis/dm-dich-vu',
        desc: 'Lấy danh mục dịch vụ xét nghiệm từ HIS sang LIS (bao gồm chỉ số con).',
        auth: 'Bearer token',
        headers: { 'Content-type': 'application/json', 'Authorization': 'Bearer {token}' },
        response: {
          MaLoaiDV: 'VS',
          TenLoaiDV: 'Vi sinh - Ký sinh trùng',
          MaDV: 'VS052',
          TenDichVu: '...',
          MaLIS: 'VS052',
          ListSubService: []
        },
        source: 'HIS-LIS Ver 2.3'
      },
      {
        method: 'GET',
        path: '/api/his/v1/lis/nguoi-benh',
        url: 'http://HIS:PORT/api/his/v1/lis/nguoi-benh?tuNgayThucHien={dd/mm/yyyy}&denNgayThucHien={dd/mm/yyyy}',
        desc: 'GET danh sách NB chờ lấy mẫu từ HIS (hỗ trợ filter khám sức khỏe, đối tượng KCB).',
        auth: 'Bearer token',
        query: ['tuNgayThucHien', 'denNgayThucHien', 'khamSucKhoe', 'hopDongKskId', 'dsDoiTuongKcb'],
        response: { code: 0, data: 'Danh sách NB', comment: '' },
        source: 'HIS-LIS Ver 2.3'
      },
      {
        method: 'POST',
        path: 'LIS:PORT/LisReceiver/web/UpdatePatient',
        url: 'http://LIS:PORT/LisReceiver/web/UpdatePatient',
        desc: 'Cập nhật thông tin hành chính bệnh nhân từ HIS sang LIS (ADT^A08). Không cho update khi đã duyệt KQ.',
        auth: 'None (LIS side)',
        body: { data: 'Bản tin HL7 ADT' },
        response: { code: 0, data: 'ACK', comment: '' },
        source: 'HIS-LIS Ver 2.3'
      }
    ]
  },
  blood: {
    name: 'Blood Bank (NHM / Tủ máu)',
    icon: 'fa-tint',
    apis: [
      {
        method: 'GET',
        path: '/api/his/v1/tu-mau/chi-dinh (GET chỉ định dự trù)',
        url: 'http://HIS:PORT/api/his/v1/tu-mau/... (theo tài liệu GET chỉ định dự trù)',
        desc: 'GET chỉ định dự trù máu. Trả thông tin chế phẩm máu trạng thái Tạo mới.',
        auth: 'Bearer token',
        source: 'HIS-NHM V1.2'
      },
      {
        method: 'POST',
        path: '/api/his/v1/tu-mau/thuc-hien | /phat | /huy-duyet | /duyet | /huy-thuc-hien | /huy-phat',
        url: 'http://HIS:PORT/api/his/v1/tu-mau/{action}',
        desc: 'Đổi trạng thái chế phẩm máu: cấp code (Tạo mới→Đang thực hiện), phát máu, hủy duyệt, hủy tiếp nhận, hủy phát.',
        auth: 'Bearer token',
        body: [{ id: 432452, maChiPhiVanChuyen: 'CPVC001' }],
        response: [{ code: 0, message: null, data: null }],
        businessRules: [
          'Phát máu chỉ khi trạng thái = Đang thực hiện',
          'Có maChiPhiVanChuyen → HIS kê thêm DV chi phí vận chuyển'
        ],
        source: 'HIS-NHM V1.2'
      },
      {
        method: 'POST',
        path: '/api/his/v1/tu-mau/nb-dv-xet-nghiem',
        url: 'http://HIS:PORT/api/his/v1/tu-mau/nb-dv-xet-nghiem',
        desc: 'Tạo dịch vụ xét nghiệm kèm chế phẩm máu từ NHM về HIS.',
        auth: 'Bearer token',
        body: [{
          maHoSo: '2306050044',
          maPhongThucHien: '210XN',
          maDichVu: '04C5.1.313b',
          soLuong: 1,
          chiDinhTuDichVuId: '432756',
          chiDinhTuLoaiDichVu: 120,
          maBacSiChiDinh: 'bs010',
          maKhoaChiDinh: 'K48'
        }],
        source: 'HIS-NHM V1.2'
      },
      {
        method: 'PUT',
        path: '/api/his/v1/tu-mau/ket-qua-che-pham-mau',
        url: 'http://HIS:PORT/api/his/v1/tu-mau/ket-qua-che-pham-mau',
        desc: 'Trả thông tin phát máu (mã túi, nhóm máu, người phát, KQ phản ứng hòa hợp...).',
        auth: 'Bearer token',
        body: [{
          id: 409714,
          maDichVu: 'HC1',
          maTuiMau: 'HC04',
          nhomMau: 1,
          maNguoiPhat1: 905,
          thoiGianDuyet: '2023-05-14T13:43:38+07:00',
          muoi1: -1, globulin1: -1, phanUngCheo1: -1
        }],
        source: 'HIS-NHM V1.2'
      },
      {
        method: 'POST',
        path: '/api/his/v1/nb-ho-so/truyen-mau',
        url: 'http://HIS:PORT/api/his/v1/nb-ho-so/truyen-mau',
        desc: 'Upload phiếu KQ phát máu PDF (maBaoCao mặc định = EMR_BA111).',
        auth: 'Bearer token',
        bodyForm: {
          maHoSo: '', soPhieu: '', taiKhoanThucHien: '', tenFile: '', file: '',
          thoiGianThucHien: '', thoiGianKy: '', trangThai: 0, loaiKy: 0,
          lanKy: 1, lanKetQua: 1, maKhoaChiDinh: '', maKhoaThucHien: ''
        },
        source: 'HIS-NHM V1.2'
      },
      {
        method: 'POST',
        path: '/api/his/v1/tu-mau/yeu-cau-tra',
        url: 'LIS cung cấp (vd: http://10.0.2.52:8082/api/YeuCauTra)',
        desc: 'HIS gửi yêu cầu trả máu sang LIS/NHM.',
        body: [{ id: 451058, lyDoTra: 'ly do', maNguoiTra: 'ISF028', thoiGianTra: '2023-07-17T11:01:18+07:00' }],
        source: 'HIS-NHM V1.2'
      },
      {
        method: 'POST',
        path: '/api/his/v1/tu-mau/duyet-tra',
        url: 'http://HIS:PORT/api/his/v1/tu-mau/duyet-tra',
        desc: 'LIS xác nhận trả máu hoặc từ chối (trangThai: 50=Duyệt, 30=Từ chối).',
        body: [{ id: 1, trangThai: 50, lyDoTra: '', maNguoiTra: '', thoiGianTra: '' }],
        source: 'HIS-NHM V1.2'
      },
      {
        method: 'POST',
        path: '/api/his/v1/tu-mau/nguoi-benh',
        url: 'http://HIS:PORT/api/his/v1/tu-mau/nguoi-benh?tuNgayThucHien=...&denNgayThucHien=...',
        desc: 'Danh sách NB có chế phẩm máu chưa tiếp nhận.',
        source: 'HIS-NHM V1.2'
      },
      {
        method: 'POST',
        path: '/api/his/v1/tu-mau/nb-dv-xet-nghiem (list)',
        url: 'http://HIS:PORT/api/his/v1/tu-mau/nb-dv-xet-nghiem?maHoSo=...&chiDinhTuDichVuId=...&chiDinhTuLoaiDichVu=',
        desc: 'Danh sách XN kèm chế phẩm máu của NB.',
        source: 'HIS-NHM V1.2'
      },
      {
        method: 'GET',
        path: '/api/his/v1/tu-mau/nb-dv-ngoai-dieu-tri',
        url: 'http://HIS:PORT/api/his/v1/tu-mau/nb-dv-ngoai-dieu-tri',
        desc: 'Kê chỉ định ngoài điều trị (Chi phí vận chuyển, Bộ Kit).',
        body: [{ maDichVu: 'CONG104', maHoSo: 26012300018, soLuong: 1, maBacSiChiDinh: 'ISF914', maKhoaChiDinh: 'KCC', chiDinhTuDichVuId: 1189204, chiDinhTuLoaiDichVu: 120 }],
        source: 'HIS-NHM V1.2'
      },
      {
        method: 'POST',
        path: '/api/his/v1/tu-mau/yeu-cau-huy_thuc_hien',
        url: 'LIS: api/CancelPatientElement',
        desc: 'HIS gửi yêu cầu hủy thực hiện máu (trạng thái Đang thực hiện).',
        body: [{ id: 451058, lyDoTra: 'ly do', maNguoiTra: 'ISF028', thoiGianTra: '...' }],
        source: 'HIS-NHM V1.2'
      },
      {
        method: 'POST',
        path: '/api/his/v1/tu-mau/nb-dv-che-pham-mau',
        url: 'http://HIS:PORT/api/his/v1/tu-mau/nb-dv-che-pham-mau',
        desc: 'NHM tạo thêm chế phẩm máu gửi HIS (khi số lượng túi thực tế > chỉ định).',
        body: [{ soPhieu: 'X260100067', maDichVu: 'CPM99', soLuong: 1, maBacSiChiDinh: 'ISF914', maKhoaChiDinh: 'K27.9', maHoSo: '26012300013', maKhoaThucHien: 'K27.9', mucDo: 10, trangThai: 30 }],
        source: 'HIS-NHM V1.2'
      }
    ]
  },
  pacs: {
    name: 'RIS / PACS',
    icon: 'fa-x-ray',
    apis: [
      {
        method: 'GET',
        path: '/api/his/v1/pacs/vr/chi-dinh',
        url: 'http://IPHIS:PORT/api/his/v1/pacs/vr/chi-dinh?soPhieu=1326',
        desc: 'KTV quét barcode phiếu chỉ định CĐHA → GET chỉ định từ HIS. Trả HL7 OMI^O23. Điều kiện: ngoại trú đã thanh toán / nội trú trạng thái Chờ tiếp nhận hoặc Đã tiếp nhận.',
        auth: 'Bearer token',
        headers: { 'Content-type': 'multipart/form-data', 'Authentication': 'Bear token' },
        query: ['soPhieu'],
        response: {
          code: 0,
          message: null,
          data: { Sign: 1234567, ID: 1327, Hl7Data: 'MSH|...OMI^O23...' }
        },
        errorCodes: [{ code: 8409, msg: 'NB không tồn tại dịch vụ' }],
        businessRules: [
          'Thành công → HIS cập nhật trạng thái gửi PACS = Đã gửi, trạng thái HIS = Đã tiếp nhận',
          '1 số phiếu nhiều chỉ định → lặp ORC, TQ1, OBR'
        ],
        source: 'HIS-RIS-PACS Ver 2.0'
      },
      {
        method: 'POST',
        path: '/services/poststudyhl7 (PACS)',
        url: 'http://IPPACS:PORT/services/poststudyhl7',
        desc: 'HIS gửi bản tin hủy chỉ định (ORC-1 = CA) sang PACS khi KTV đổi trạng thái trên HIS.',
        auth: 'None specified',
        body: { Sign: 1234567, ID: 1327, Hl7Data: 'MSH|...ORC|CA|...' },
        response: {
          success: { code: 0, message: 'MSH|...ACK^O23...MSA|CA|...' },
          fail: { code: 1, message: 'MSA|CR|...ERR|||||||Dịch vụ đã được thực hiện' }
        },
        source: 'HIS-RIS-PACS Ver 2.0'
      },
      {
        method: 'POST',
        path: '/api/his/v1/pacs/vr/ket-qua',
        url: 'http://IPHIS:PORT/api/his/v1/pacs/vr/ket-qua',
        desc: 'Cập nhật kết quả text (ORU^R01) từ RIS-PACS sang HIS. Kiểm tra trạng thái HIS = Đã tiếp nhận / Đã có kết quả.',
        auth: 'Bearer token',
        body: { comment: null, data: 'Bản tin HL7 ORU' },
        response: {
          code: 0,
          message: 'MSH|...ACK^O23...MSA|CA|...',
          data: null
        },
        businessRules: [
          'Cập nhật: Kết quả, Kết luận, Người TH chính/phụ/giúp việc, Mã máy, Link view ảnh, Trạng thái PACS',
          'Nếu thông tin hành chính lệch → gửi kèm ADT^A08',
          'Nhiều tình huống phản hồi ACK chi tiết (số phiếu, ID, trạng thái, mã HS, mã BN, người thực hiện, mã máy)'
        ],
        source: 'HIS-RIS-PACS Ver 2.0'
      },
      {
        method: 'POST',
        path: '/api/his/v1/pacs/vr/ket-qua-pdf',
        url: 'http://IPHIS:PORT/api/his/v1/pacs/vr/ket-qua-pdf',
        desc: 'Cập nhật kết quả PDF (ký số hoặc không) từ RIS-PACS sang HIS.',
        auth: 'Bearer token',
        bodyForm: {
          maHoSo: '', maBaoCao: 'CLS01|CLS02|CLS03|...', soPhieu: '',
          taiKhoanThucHien: '', tenFile: '', file: '',
          thoiGianKetQua: '', thoiGianKy: '', trangThai: 0, loaiKy: 0,
          lanKy: 1, lanKetQua: 1, maKhoaChiDinh: '', maKhoaThucHien: ''
        },
        response: { code: 0, message: '', data: {} },
        businessRules: [
          'maBaoCao theo danh mục: CLS01 (MRI), CLS02 (CT), CLS03 (X-Quang), CLS04 (DSA), CLS05 (Siêu âm), CLS06 (Nội soi), CLS07 (Can thiệp), CLS08 (TDCN)'
        ],
        source: 'HIS-RIS-PACS Ver 2.0'
      }
    ]
  }
};

const HL7_MESSAGES = {
  'OMI^O23': {
    title: 'OMI^O23 — Order Message for Imaging (HIS → PACS)',
    version: 'HL7 v2.7',
    source: 'HIS-RIS-PACS',
    sample: `MSH|^~\\&|HIS|ISOFH|PACS|PACS|20211126143416+0700||OMI^O23^OMI_O23|1327|P|2.7|||AL|ER|VNM|UNICODE UTF-8
PID|1||2111260015^2111000388^019928372||NGUYỄN TUẤN KIM||19910111000000+0700|M|||Đông Anh, Hà Nội, Việt Nam ||^0988273621
PV1|1|O|^P02^G20^^^^^^KKB2-Khoa khám bệnh||||minhpv^Phạm Văn Minh||||||||||||2111260015|||||||||||||||||||||||||20211126142852+0700
IN1|1|DN4897289347892|BHYT
ORC|NW|1327|ABC1^Phòng test 1|CLS010^HIS|CM|||||||minhpv^Phạm Văn Minh|||20211126143040+0700||||||||||||20211126143040+0700||O
TQ1|1|1|||||20211126143040+0700||R
OBR|1|34820|ABC1^Phòng test 1|CLS010^Khớp vai phải|||20211126143040+0700||||||đau đầu|||minhpv^Phạm Văn Minh||KKB2-Khoa khám bệnh||KKB2-Khoa khám bệnh||||MR||||||WALK
OBX|1|TX|^HEIGHT||90|cm
OBX|2|TX|^WEIGHT||13|kg`,
    segments: [
      { name: 'MSH', fields: [
        { id: 'MSH-1', name: 'Field Separator', req: true, note: '|' },
        { id: 'MSH-2', name: 'Encoding Characters', req: true, note: '^~\\&' },
        { id: 'MSH-3', name: 'Sending Application', note: 'HIS' },
        { id: 'MSH-4', name: 'Sending Facility', note: 'ISOFH' },
        { id: 'MSH-5', name: 'Receiving Application', note: 'PACS' },
        { id: 'MSH-6', name: 'Receiving Facility', note: 'PACS' },
        { id: 'MSH-7', name: 'Date/Time of Message', req: true },
        { id: 'MSH-9', name: 'Message Type', req: true, note: 'OMI^O23^OMI_O23' },
        { id: 'MSH-10', name: 'Message Control ID', req: true, note: 'Số phiếu' },
        { id: 'MSH-11', name: 'Processing ID', req: true, note: 'P' },
        { id: 'MSH-12', name: 'Version ID', req: true, note: '2.7' },
        { id: 'MSH-17', name: 'Country Code', note: 'VNM' },
        { id: 'MSH-18', name: 'Character Set', note: 'UNICODE UTF-8' }
      ]},
      { name: 'PID', fields: [
        { id: 'PID-3', name: 'Patient Identifier List', req: true, note: 'Mã HS ^ Mã BN ^^ Số CMND/HC' },
        { id: 'PID-5', name: 'Patient Name', req: true },
        { id: 'PID-7', name: 'Date/Time of Birth' },
        { id: 'PID-8', name: 'Administrative Sex', note: 'F / M' },
        { id: 'PID-11', name: 'Patient Address' },
        { id: 'PID-13.2', name: 'Phone Number' }
      ]},
      { name: 'PV1', fields: [
        { id: 'PV1-2', name: 'Patient Class', req: true, note: 'I=Inpatient, O=Outpatient' },
        { id: 'PV1-3', name: 'Assigned Patient Location', note: 'Khoa/Phòng' },
        { id: 'PV1-7', name: 'Attending Doctor', note: 'Tên đăng nhập ^ Tên BS' },
        { id: 'PV1-19', name: 'Visit Number', note: 'Mã HS' },
        { id: 'PV1-44', name: 'Admit Date/Time', req: true }
      ]},
      { name: 'IN1', fields: [
        { id: 'IN1-2', name: 'Insurance Plan ID', req: true, note: 'Thẻ BHYT' },
        { id: 'IN1-3', name: 'Insurance Company ID', req: true, note: 'BHYT' }
      ]},
      { name: 'ORC', fields: [
        { id: 'ORC-1', name: 'Order Control', req: true, note: 'NW=New, CA=Cancel' },
        { id: 'ORC-2', name: 'Placer Order Number', req: true, note: 'Số phiếu' },
        { id: 'ORC-3', name: 'Filler Order Number', note: 'Mã phòng ^ Tên phòng' },
        { id: 'ORC-4', name: 'Placer Group Number', note: 'Mã DV ^ HIS' },
        { id: 'ORC-5', name: 'Order Status', note: 'CM' },
        { id: 'ORC-12', name: 'Ordering Provider' },
        { id: 'ORC-15', name: 'Order Effective Date/Time' },
        { id: 'ORC-29', name: 'Order Type', note: 'I / O' }
      ]},
      { name: 'TQ1', fields: [
        { id: 'TQ1-2', name: 'Quantity', note: '1' },
        { id: 'TQ1-7', name: 'Start Date/Time' },
        { id: 'TQ1-9', name: 'Priority', note: 'S=Cấp cứu, R=Thường' }
      ]},
      { name: 'OBR', fields: [
        { id: 'OBR-2', name: 'Placer Order Number', req: true, note: 'ID dịch vụ' },
        { id: 'OBR-3', name: 'Filler Order Number', note: 'Mã phòng ^ Tên phòng' },
        { id: 'OBR-4', name: 'Universal Service Identifier', note: 'Mã DV ^ Tên DV' },
        { id: 'OBR-7', name: 'Observation Date/Time' },
        { id: 'OBR-13', name: 'Relevant Clinical Info', note: 'Chẩn đoán' },
        { id: 'OBR-16', name: 'Ordering Provider' },
        { id: 'OBR-18', name: 'Placer Field 1', note: 'Mã khoa - Khoa chỉ định' },
        { id: 'OBR-20', name: 'Filler Field 1', note: 'Mã khoa - Khoa thực hiện' },
        { id: 'OBR-24', name: 'Diagnostic Serv Sect ID', note: 'MR / CT / RX / RUS / ...' },
        { id: 'OBR-30', name: 'Transportation Mode', note: 'WALK / PORT / CART / WHLC' }
      ]},
      { name: 'OBX', fields: [
        { id: 'OBX-2', name: 'Value Type', note: 'TX' },
        { id: 'OBX-3', name: 'Observation Identifier', note: 'HEIGHT / WEIGHT' },
        { id: 'OBX-5', name: 'Observation Value' },
        { id: 'OBX-6', name: 'Units', note: 'cm / kg' }
      ]}
    ]
  },
  'ORU^R01': {
    title: 'ORU^R01 — Observation Result (LIS/PACS → HIS)',
    version: 'HL7 v2.5 / v2.7',
    source: 'HIS-LIS & HIS-RIS-PACS',
    sample: `MSH|^~\\&|PACS|PACS|HIS|ISOFT|20210923145113||ORU^R01^ORU_R01|1074|P|2.7|||AL|NE|VNM|UNICODE UTF8
PID|||2109230010^2109000361||NGUYỄN HƯNG TIẾN||19990911|M|||Uy Nỗ, Đông Anh, Hà Nội, Việt Nam|
ORC|NW|1074|CLS001|CLS001^HIS|SC|||||||^Phạm Văn Minh|||20210923144701||||||||||||20210923145026||O
OBR||25211|CLS001|CLS001^Sọ Não|||20210923144701+0700|20210923145026+0700||||||20210923144701+0700||^Phạm Văn Minh||||CĐHA||20210923145112+0700||MR||||||WALK||admin^Dr. Admin||admin^Dr. Admin|admin^Dr. Admin||0|
TQ1||1|||||20210923144701+0700|20210923145026+0700|N|||||
OBX|1|TX|^Resulttext||<p>...</p>||||||F
OBX|2|TX|^Conclusion||Bình thường.||||||F|||||||may09990
OBX|3|TX|^Reportlink||||||||F
OBX|4|TX|^Imagelink||http://.../viewexi?...||||||F`,
    segments: [
      { name: 'MSH', fields: [
        { id: 'MSH-9', name: 'Message Type', note: 'ORU^R01^ORU_R01' },
        { id: 'MSH-10', name: 'Message Control ID', note: 'Số phiếu' }
      ]},
      { name: 'ORC', fields: [
        { id: 'ORC-1', name: 'Order Control', note: 'SC = Order is completed (có kết quả)' },
        { id: 'ORC-2', name: 'Placer Order Number', note: 'Số phiếu' }
      ]},
      { name: 'OBR', fields: [
        { id: 'OBR-2', name: 'Placer Order Number', note: 'ID dịch vụ' },
        { id: 'OBR-7', name: 'Observation Date/Time', note: 'Thời gian tiếp nhận' },
        { id: 'OBR-8', name: 'Observation End Date/Time', note: 'Thời gian chụp xong' },
        { id: 'OBR-22', name: 'Results Rpt/Status Chng Date/Time' },
        { id: 'OBR-24', name: 'Diagnostic Serv Sect ID' },
        { id: 'OBR-32', name: 'Principal Result Interpreter', note: 'Người thực hiện chính' },
        { id: 'OBR-34', name: 'Technician', note: 'Người thực hiện phụ' },
        { id: 'OBR-35', name: 'Transcriptionist', note: 'Người giúp việc' }
      ]},
      { name: 'OBX', fields: [
        { id: 'OBX-1', name: 'Set ID', note: '1=Resulttext, 2=Conclusion, 3=Reportlink, 4=Imagelink' },
        { id: 'OBX-2', name: 'Value Type', note: 'TX / NM / ST' },
        { id: 'OBX-3', name: 'Observation Identifier' },
        { id: 'OBX-5', name: 'Observation Value', note: 'Kết quả / Kết luận / Link' },
        { id: 'OBX-11', name: 'Observation Result Status', note: 'F = Final' },
        { id: 'OBX-18', name: 'Equipment Instance Identifier', note: 'Serial Number / Mã máy' }
      ]}
    ]
  },
  'OML^O21': {
    title: 'OML^O21 — Laboratory Order (HIS → LIS)',
    version: 'HL7 v2.5',
    source: 'HIS-LIS Ver 2.3',
    sample: `MSH|^~\\&|HL7_HIS|HIS|INFINITY\\S\\2.2|Roche Diagnostics|20241113141639+0700||OML^O21^OML_O21|99055|P|2.5|||AL|ER|VNM|UNICODE UTF-8
PID|1|2302000727|||^HÀ VĂN TRƯỞNG|^HA VAN TRUONG|19940101000000+0700|F|^Nữ||Ban Ngoại, Đại Từ, Thái Nguyên, Việt Nam^^^^^Việt Nam||0988777888
PV1|1|O|^^^^^^^^KNL-Khoa Nội tim mạch Người lớn||||ISF587-Vương Thị Linh||||||||||||2411120019
IN1|1||DV
ORC|NW|99055|||||||20241113095419+0700|||ISF587^Vương Thị Linh|^^^KN04^^^^^Khoa hóa sinh||||DT0023^Dịch vụ|||||||KHKH3^^Khoa Khám bệnh 2^P104.3^Phòng 104 - Bàn 3
TQ1|||||||||R^Thường
OBR|1|782154-279754||k^K+^^23.0058.1487a^^ 
DG1|||^R82.4-Aceton niệu`,
    segments: [
      { name: 'MSH', fields: [
        { id: 'MSH-9', name: 'Message Type', note: 'OML^O21^OML_O21' },
        { id: 'MSH-12', name: 'Version ID', note: '2.5' }
      ]},
      { name: 'ORC', fields: [
        { id: 'ORC-1', name: 'Order Control', note: 'NW / OK / OR / OE / DC / SC' },
        { id: 'ORC-2', name: 'Placer Order Number', note: 'Số phiếu' },
        { id: 'ORC-4', name: 'Placer Group Number', note: 'Mã XN gửi LIS ^ Tên' },
        { id: 'ORC-12', name: 'Ordering Provider' },
        { id: 'ORC-13', name: 'Enterer\'s Location', note: 'Mã cơ sở / Phòng thực hiện' },
        { id: 'ORC-17', name: 'Enterer\'s Authorization', note: 'Loại đối tượng NB' },
        { id: 'ORC-19', name: 'Action By', note: 'Người lấy mẫu' },
        { id: 'ORC-24', name: 'Ordering Provider Address', note: 'Khoa chỉ định' }
      ]},
      { name: 'OBR', fields: [
        { id: 'OBR-2', name: 'Placer Order Number', note: 'ID DV cha – ID DV con (nếu có chỉ số con)' },
        { id: 'OBR-4', name: 'Universal Service Identifier', note: 'Mã XN LIS ^ Tên' },
        { id: 'OBR-9', name: 'Collection Volume / Payment flag', note: 'CTT=Chưa TT / DTT=Đã TT' }
      ]},
      { name: 'DG1', fields: [
        { id: 'DG1-3', name: 'Diagnosis Code', note: 'Chẩn đoán text / ICD' }
      ]},
      { name: 'TQ1', fields: [
        { id: 'TQ1-9', name: 'Priority', note: 'S / R / ASAP' }
      ]}
    ]
  },
  'ACK^O23': {
    title: 'ACK^O23 — Acknowledgment',
    version: 'HL7 v2.7',
    source: 'HIS-RIS-PACS',
    sample: `MSH|^~\\&|HIS|ISOFT|PACS|PACS|20211129095629.652+0700||ACK^O23^ACK|44901|P|2.7
MSA|CA|1074
ERR|||||||Không tồn tại CĐHA có số phiếu 10714, Mã hồ sơ: 2109230010`,
    segments: [
      { name: 'MSA', fields: [
        { id: 'MSA-1', name: 'Acknowledgment Code', req: true, note: 'CA=Accept, CR=Reject, CE=Error' },
        { id: 'MSA-2', name: 'Message Control ID', req: true }
      ]},
      { name: 'ERR', fields: [
        { id: 'ERR-7', name: 'Diagnostic Information', note: 'Câu thông báo lỗi cho PACS/LIS' }
      ]}
    ]
  },
  'ADT^A08': {
    title: 'ADT^A08 — Update Patient Information',
    version: 'HL7 v2.5 / v2.7',
    source: 'HIS-LIS & HIS-RIS-PACS',
    sample: `MSH|^~\\&|HIS|ISOFH|PACS|PACS|20211126143416+0700||ADT^A08^ADT_A01|1327|P|2.7|||AL|ER|VNM|UNICODE UTF-8
PID|1||2111260015^2111000388^09374619||NGUYỄN TUẤN KIM||19910111000000+0700|M|||Đông Anh, Hà Nội, Việt Nam|^0988274635
PV1|1|O|^P02^G20^^^^^^KKB2-Khoa khám bệnh||||minhpv^Phạm Văn Minh||||||||||||2111260015|||||||||||||||||||||||||20211126142852+0700
IN1|1|DN4897289347892|BHYT`,
    segments: [
      { name: 'MSH', fields: [
        { id: 'MSH-9', name: 'Message Type', note: 'ADT^A08^ADT_A01' }
      ]},
      { name: 'PID', fields: [
        { id: 'PID-5', name: 'Patient Name' },
        { id: 'PID-7', name: 'Date of Birth' },
        { id: 'PID-8', name: 'Sex' },
        { id: 'PID-11', name: 'Address' },
        { id: 'PID-13', name: 'Phone' }
      ]}
    ]
  }
};

const MAPPINGS = {
  patient: {
    title: 'Patient Mapping',
    headers: ['Field', 'HIS', 'LIS (HL7)', 'PACS (HL7)', 'Blood Bank'],
    rows: [
      ['Mã hồ sơ', 'maHoSo', 'PID-3 / PV1-19', 'PID-3 / PV1-19', 'maHoSo'],
      ['Mã NB', 'maNb', 'PID-2 / PID-3', 'PID-3', 'maNb'],
      ['Họ tên', 'tenNb', 'PID-5', 'PID-5', 'tenNb'],
      ['Ngày sinh', 'ngaySinh', 'PID-7', 'PID-7', 'ngaySinh'],
      ['Giới tính', 'gioiTinh', 'PID-8 (M/F)', 'PID-8', 'gioiTinh'],
      ['Địa chỉ', 'diaChi', 'PID-11', 'PID-11', 'diaChi'],
      ['SĐT', 'soDienThoai', 'PID-13', 'PID-13.2', '—'],
      ['CMND/HC', 'soCMND', 'PID-3', 'PID-3', '—']
    ]
  },
  service: {
    title: 'Service / Order Mapping',
    headers: ['Field', 'HIS', 'LIS', 'PACS', 'Blood Bank'],
    rows: [
      ['Số phiếu', 'soPhieu', 'ORC-2 / MSH-10', 'ORC-2 / MSH-10', 'soPhieu'],
      ['ID dịch vụ', 'idDichVu', 'OBR-2', 'OBR-2', 'id (CPM)'],
      ['Mã dịch vụ', 'maDichVu', 'ORC-4 / OBR-4', 'ORC-4 / OBR-4', 'maDichVu'],
      ['Tên dịch vụ', 'tenDichVu', 'OBR-4.2', 'OBR-4.2', 'tenDichVu'],
      ['Trạng thái', 'trangThai', 'ORC-1 (NW/OK/OR/OE/SC/DC)', 'ORC-1 (NW/CA)', '10/15/30/...'],
      ['Ưu tiên', 'uuTien', 'TQ1-9 (S/R/ASAP)', 'TQ1-9 (S/R)', 'mucDo']
    ]
  },
  result: {
    title: 'Result Mapping',
    headers: ['Field', 'HIS', 'LIS (ORU)', 'PACS (ORU)', 'Blood Bank'],
    rows: [
      ['Kết quả text', 'ketQua', 'OBX Resulttext', 'OBX Resulttext', '—'],
      ['Kết luận', 'ketLuan', '—', 'OBX Conclusion', '—'],
      ['Link ảnh', 'imageLink', '—', 'OBX Imagelink', '—'],
      ['Link phiếu', 'reportLink', '—', 'OBX Reportlink', '—'],
      ['Mã máy', 'maMay', 'OBX-18', 'OBX-18', '—'],
      ['Người TH chính', 'nguoiThucHien', 'OBR-10 / OBX-16', 'OBR-32', 'maNguoiPhat1'],
      ['PDF', 'file PDF', 'API nb-ho-so/lis', 'API ket-qua-pdf', 'API truyen-mau']
    ]
  },
  status: {
    title: 'Status Mapping',
    headers: ['HIS Status', 'LIS (ORC-1)', 'PACS (ORC-1)', 'Blood Bank'],
    rows: [
      ['Chờ tiếp nhận', '—', '—', 'Tạo mới (10)'],
      ['Chờ lấy mẫu', 'OK', '—', '—'],
      ['Đã lấy mẫu', 'OR', '—', '—'],
      ['Đã tiếp nhận', 'OE', 'NW → Đã tiếp nhận', 'Đang thực hiện'],
      ['Đã có kết quả', 'SC', 'SC', 'Đã phát'],
      ['Hủy mẫu / Hủy', 'DC', 'CA', 'Hủy duyệt / Yêu cầu trả']
    ]
  },
  imaging: {
    title: 'Imaging / Modality Mapping',
    headers: ['Modality Code', 'Mô tả', 'Nguồn'],
    rows: [
      ['MR / NMR', 'Cộng hưởng từ (MRI)', 'OBR-24 / HIS ServiceGroup'],
      ['CT', 'Cắt lớp vi tính', 'OBR-24'],
      ['RX', 'X-Quang / DSA', 'OBR-24'],
      ['RUS', 'Siêu âm', 'OBR-24'],
      ['OTH', 'Nội soi', 'OBR-24']
    ]
  },
  blood: {
    title: 'Blood Product Mapping',
    headers: ['Field', 'HIS', 'NHM / LIS'],
    rows: [
      ['ID chế phẩm', 'id', 'id'],
      ['Mã túi máu', 'maTuiMau', 'maTuiMau'],
      ['Nhóm máu', 'nhomMau', 'nhomMau (đồng bộ)'],
      ['Mức độ', 'mucDo', '10=Thường, 20=Khẩn 2GĐ, 30=Khẩn 1GĐ, 40=Cấp cứu'],
      ['Người phát 1/2', 'maNguoiPhat1/2', 'maNguoiPhat1/2'],
      ['KQ hòa hợp', 'muoi/globulin/phanUngCheo', 'Âm tính=-1, Dương=1, 1+..4+'],
      ['Chi phí VC', 'maChiPhiVanChuyen', 'CHI037']
    ]
  }
};

const WORKFLOWS = [
  {
    title: 'LIS — Quy trình chỉ định & trả kết quả xét nghiệm',
    steps: [
      'Bác sĩ kê dịch vụ xét nghiệm trên HIS → In phiếu chỉ định',
      'BN đóng phí (nếu cần) → Quét Barcode Mã hồ sơ / Số phiếu tại phòng lấy mẫu (LIS)',
      'LIS gọi API GET chỉ định HIS (theo maHoSo + ngày hoặc soPhieu)',
      'HIS kiểm tra điều kiện → Trả bản tin OML^O21',
      'LIS tiếp nhận thành công → Gọi API cập nhật trạng thái (ORC-1 = OE)',
      'Thực hiện xét nghiệm → KTV Duyệt kết quả',
      'LIS tự động trả ORU^R01 (kết quả text) + file PDF về HIS',
      'HIS cập nhật Trạng thái = Đã có kết quả → BS lâm sàng xem KQ + PDF'
    ]
  },
  {
    title: 'Blood Bank — Quy trình dự trù & phát máu',
    steps: [
      'Khoa lâm sàng chỉ định dịch vụ + in phiếu dự trù máu',
      'Quét Barcode phiếu dự trù → NHM GET chỉ định dự trù từ HIS',
      'NHM tiếp nhận → Gọi API đổi trạng thái Tạo mới → Đang thực hiện',
      'Thực hiện XN phản ứng hòa hợp → NHM tạo DV XN kèm về HIS',
      'Phát máu: trả thông tin túi máu + nhóm máu + người phát → trạng thái Đã phát',
      'Upload PDF phiếu truyền máu về HIS',
      'Hoặc Hủy duyệt / Yêu cầu trả máu theo nghiệp vụ'
    ]
  },
  {
    title: 'RIS/PACS — Quy trình chỉ định CĐHA & trả kết quả',
    steps: [
      'BS kê dịch vụ CĐHA → In phiếu chỉ định (có barcode)',
      'KTV quét barcode → RIS gọi API GET chỉ định HIS (soPhieu)',
      'HIS kiểm tra điều kiện thanh toán / trạng thái → Trả OMI^O23',
      'HIS cập nhật trạng thái gửi PACS = Đã gửi',
      'RIS điều phối đến Modality → Chụp → Lưu ảnh PACS',
      'BS CĐHA đọc & duyệt trên RIS → Trả ORU^R01 (kết quả + link DICOM Viewer)',
      'Gửi file PDF phiếu kết quả qua API ket-qua-pdf',
      'HIS cập nhật → BS lâm sàng xem ảnh (WebView) + phiếu KQ'
    ]
  }
];

const CHANGELOG = [
  { version: 'LIS 2.3', date: '03/11/2025', changes: 'Cập nhật tài liệu, thêm maBaoCao, OBR-9 thanh toán, ASAP, cơ sở, phòng thực hiện' },
  { version: 'LIS 2.2', date: '14/11/2024', changes: 'Cập nhật API theo chuẩn HL7, thêm các trường GET chi-dinh' },
  { version: 'LIS 2.1', date: '14/03/2023', changes: 'Bổ sung API cho khám đoàn' },
  { version: 'LIS 2.0', date: '10/12/2021', changes: 'Tạo mới tài liệu tích hợp HIS-LIS' },
  { version: 'NHM 1.2', date: '05/02/2026', changes: 'Thêm mã kho vào API GET chỉ định' },
  { version: 'NHM 1.1', date: '28/01/2026', changes: 'Thêm API Kê ngoài điều trị; Yêu cầu hủy thực hiện; API kê chế phẩm máu' },
  { version: 'NHM 1.0', date: '10/06/2023', changes: 'Tạo mới tài liệu HIS – Tủ máu' },
  { version: 'PACS 2.0', date: '20/11/2021', changes: 'Cập nhật tài liệu cho dự án (Do Duy Tho)' }
];

const ERRORS = [
  { code: '0', title: 'Thành công', desc: 'Request xử lý thành công', type: 'success' },
  { code: '1003', title: 'Tài khoản không tồn tại', desc: 'Auth login — username không có trong hệ thống', type: 'auth' },
  { code: '1004', title: 'Mật khẩu không đúng', desc: 'Auth login — password sai', type: 'auth' },
  { code: '8409', title: 'NB không tồn tại dịch vụ', desc: 'PACS GET chỉ định — số phiếu không có dịch vụ hợp lệ', type: 'business' },
  { code: '8712', title: 'Không tồn tại mã hồ sơ', desc: 'LIS GET chỉ định — maHoSo không tồn tại', type: 'business' },
  { code: '8713', title: 'Không tồn tại XN có ngày thực hiện', desc: 'LIS GET chỉ định — không có dịch vụ đúng ngày', type: 'business' },
  { code: '1 / CR', title: 'Commit Reject (MSA|CR)', desc: 'ACK lỗi — dịch vụ đã thực hiện / không tìm thấy bản ghi / trạng thái không hợp lệ', type: 'hl7' },
  { code: 'CA', title: 'Commit Accept (MSA|CA)', desc: 'ACK thành công', type: 'success' },
  { code: '401/403', title: 'Unauthorized / Forbidden', desc: 'Token hết hạn hoặc không có quyền', type: 'http' },
  { code: 'Timeout', title: 'Request Timeout', desc: 'Kết nối timeout khi gọi API liên hệ thống', type: 'http' },
  { code: 'Validation', title: 'Validation Error', desc: 'Thiếu trường bắt buộc / sai định dạng (maHoSo, soPhieu, id...)', type: 'validation' }
];

const WORK_ITEMS = [
  { icon: 'fa-book-open', title: 'Đọc tài liệu tích hợp hệ thống', desc: 'Phân tích tài liệu HIS-LIS, HIS-NHM, HIS-RIS/PACS để nắm yêu cầu kết nối.' },
  { icon: 'fa-search', title: 'Phân tích yêu cầu & nghiệp vụ bệnh viện', desc: 'Điều kiện thanh toán, trạng thái dịch vụ, luồng ngoại trú / nội trú / BHYT.' },
  { icon: 'fa-project-diagram', title: 'Phân tích Business Flow & Sequence Flow', desc: 'Vẽ luồng từ chỉ định → tiếp nhận → thực hiện → trả kết quả → xem trên HIS.' },
  { icon: 'fa-code', title: 'Phân tích REST API & thiết kế Spec', desc: 'Endpoint, Method, Header, Body, Response, Error Code, Business Rule từ tài liệu.' },
  { icon: 'fa-key', title: 'Thiết kế luồng Authentication', desc: 'Login → Bearer token → gắn Authorization header cho mọi request tiếp theo.' },
  { icon: 'fa-exchange-alt', title: 'Data Mapping (Patient, Service, Result, Status...)', desc: 'Mapping trường HIS ↔ HL7 segment/field ↔ hệ thống vệ tinh.' },
  { icon: 'fa-file-code', title: 'Phân tích & xử lý bản tin HL7', desc: 'OMI^O23, OML^O21, ORU^R01, ACK, ADT^A08 — segment, field, component.' },
  { icon: 'fa-vial', title: 'Kiểm thử API bằng Postman', desc: 'Gửi request, kiểm tra response, status code, body, error scenarios.' },
  { icon: 'fa-bug', title: 'Debug lỗi tích hợp & phân tích Log', desc: 'Theo dõi Request/Response, xác định nguyên nhân MSA|CR, ERR-7, code lỗi.' },
  { icon: 'fa-sync', title: 'Theo dõi đồng bộ dữ liệu & Go-live support', desc: 'Hỗ trợ go-live, xử lý Change Request, cập nhật tài liệu khi API thay đổi.' }
];
