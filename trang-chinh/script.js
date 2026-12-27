// ============================================================
// PHẦN 0: LẤY CÁC PHẦN TỬ HTML CẦN THAO TÁC
// ============================================================
// Ô nhập tên Pokemon (nơi người dùng gõ và bấm Enter)
const searchInput = document.getElementById('search');
// Vùng màn hình trái dùng để hiển thị ảnh Pokemon
const display = document.getElementById('display');
// <datalist> chứa các <option> gợi ý tên Pokemon
const pokemonList = document.getElementById('mylist');
// Bản đồ: tên fieldLogic -> phần tử HTML tương ứng, giúp tránh lặp code querySelector
const infoFields = {
  name: document.querySelector('#species'),   // Tên
  type: document.querySelector('#type'),      // Loại
  height: document.querySelector('#height'),  // Chiều cao
  weight: document.querySelector('#weight'),  // Cân nặng
  bio: document.querySelector('#bio')         // Mô tả (Bio)
};

// ============================================================
// PHẦN 1: TỐI ƯU DANH SÁCH GỢ Ý (THAY THẾ ~200 THẺ <option> CỨNG)
// ============================================================
// Gọi PokeAPI lấy danh sách 200 Pokemon đầu tiên để đổ vào <datalist>
fetch('https://pokeapi.co/api/v2/pokemon?limit=200')
  // Nhận phản hồi từ server
  .then(function (response) {
    // Nếu lỗi mạng / mã lỗi thì ném lỗi để .catch xử lý
    if (!response.ok) throw new Error('Không lấy được danh sách Pokemon');
    // Chuyển JSON thành object JS, trong đó results là mảng {name, url}
    return response.json();
  })
  // Nhận object chứa mảng results
  .then(function (data) {
    // DocumentFragment: "thùng chứa" tạm trên bộ nhớ, thêm nhiều option rồi mới đổ 1 lần vào DOM
    // => nhanh hơn nhiều so với appendChild từng cái trực tiếp lên <datalist>
    const fragment = document.createDocumentFragment();
    // Duyệt từng Pokemon trong danh sách
    data.results.forEach(function (pokemon) {
      // Tạo thẻ <option> mới
      const option = document.createElement('option');
      // Gán tên Pokemon làm nội dung gợi ý
      option.textContent = pokemon.name;
      // Đưa option vào thùng tạm
      fragment.appendChild(option);
    });
    // Đổ toàn bộ danh sách vào <datalist> chỉ với 1 thao tác DOM
    pokemonList.appendChild(fragment);
  })
  // Nếu lỗi khi tải danh sách, không làm ảnh hưởng việc tìm kiếm, chỉ ghi log
  .catch(function (error) {
    console.error('Lỗi tải danh sách gợi ý:', error);
  });

// ============================================================
// PHẦN 2: CÁC HÀM TIỆN ÍCH ĐỂ CẬP NHẬT GIAO DIỆN
// ============================================================
// Ghi giá trị vào 1 ô thông tin (xóa giá trị cũ rồi thêm <div class="desc">)
function setInfo(id, value) {
  // Lấy phần tử .info tương ứng (vd #species)
  const field = infoFields[id];
  // Tìm thẻ .desc cũ nếu đã có kết quả lần trước
  const existingDesc = field.querySelector('.desc');
  // Nếu có thì xóa đi để không bị chồng chéo
  if (existingDesc) existingDesc.remove();
  // Nếu có dữ liệu hợp lệ
  if (value !== undefined && value !== null) {
    // Tạo thẻ <div> để chứa giá trị (CSS class .desc quy định màu chữ/trắng...)
    const desc = document.createElement('div');
    // Gắn class để CSS áp dụng định dạng
    desc.className = 'desc';
    // Gán nội dung an toàn (textContent không chèn HTML lạ từ API)
    desc.textContent = value;
    // Thêm vào cuối ô thông tin, ngay dưới nhãn Name/Type/...
    field.appendChild(desc);
  } else {
    // Không có dữ liệu thì trả lại dấu gạch dưới như ban đầu
    field.appendChild(document.createTextNode('_____'));
  }
}

// Đưa tất cả 5 ô thông tin về trạng thái ban đầu "_____"
function clearInfo() {
  // Duyệt qua từng key của infoFields
  Object.keys(infoFields).forEach(function (id) {
    // Lấy phần tử .info
    const field = infoFields[id];
    // Giữ lại nhãn (Name/Type/...) rồi đặt lại phần giá trị thành _____
    field.innerHTML = `<div class="label">${field.querySelector('.label').textContent}</div>_____`;
  });
}

// Đổ dữ liệu Pokemon + Ability vừa lấy được lên màn hình
function renderPokemon(pokemon, ability) {
  // Bio nằm ở API Ability (không nằm trong /pokemon/):
  // tìm bản dịch tiếng Đức trong effect_entries; ví dụ butterfree ->
  // "Erhöht die Genauigkeit von Attacken um 30%"
  // (fallback: phần tử index 1, rồi đến tiếng Anh nếu không có tiếng Đức)
  const bioEntry =
    ability.effect_entries.find((entry) => entry.language.name === 'de') ||
    ability.effect_entries[1] ||
    ability.effect_entries.find((entry) => entry.language.name === 'en');

  // Đường dẫn ảnh hoạt hình Gen V: lưu ý key trong API là front_default (gạch dưới)
  const sprite =
    pokemon.sprites.versions['generation-v']['black-white'].animated.front_default;

  // Thay ảnh Poké Ball mặc định bằng ảnh GIF của Pokemon vừa tìm
  display.innerHTML = `<div class="pokemon-image"><img src="${sprite}" alt="${pokemon.name}"></div>`;

  // Lần lượt điền 5 ô thông tin theo đúng field yêu cầu
  setInfo('name', pokemon.name);                              // tên: name
  setInfo('type', pokemon.types[0].type.name);                // loại: types[0].type.name
  setInfo('height', `0.${pokemon.height}m`);                  // chiều cao: height (đơn vị dm -> m)
  setInfo('weight', `${Math.round(pokemon.weight / 4.3)}lbs`);// cân nặng: weight (đổi sang lbs như trang mẫu)
  setInfo('bio', bioEntry ? bioEntry.short_effect : '_____'); // bio: short_effect của Ability
}

// ============================================================
// PHẦN 3: LUỒNG FETCH CHÍNH KHI NGƯỜI DÙNG BẤM ENTER
//   Ô nhập -> fetch /pokemon/<tên> -> fetch /ability/<url>
//   -> renderPokemon() | nếu lỗi -> .catch() reset giao diện
//   (dùng .then().then().catch(), không dùng async/await)
// ============================================================
// Đăng ký sự kiện nhấn phím trên ô tìm kiếm
searchInput.addEventListener('keydown', function (event) {
  // Chỉ xử lý khi phím vừa bấm là Enter, các phím khác bỏ qua
  if (event.key !== 'Enter') return;
  // Lấy text người dùng nhập, cắt khoảng trắng hai đầu, chuyển về chữ thường
  const query = searchInput.value.trim().toLowerCase();
  // Nếu người dùng bấm Enter khi ô trống thì không gọi API
  if (!query) return;

  // BƯỚC 1: Gọi API Pokemon theo tên -> trả về một Promise
  fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(query)}`)
    // BƯỚC 2: Promise hoàn thành với đối tượng Response (chưa phải dữ liệu)
    .then(function (response) {
      // Nếu status không phải 2xx (vd 404 khi sai tên) => ném lỗi, nhảy thẳng tới .catch
      if (!response.ok) throw new Error('Không tìm thấy Pokemon: ' + query);
      // Đọc nội dung JSON và trả tiếp Promise chứa object Pokemon
      return response.json();
    })
    // BƯỚC 3: Nhận object Pokemon (có name, types, height, weight, sprites, abilities...)
    .then(function (pokemon) {
      // Lấy URL của ability đầu tiên, vì Bio (mô tả) được lưu ở endpoint Ability
      const abilityUrl = pokemon.abilities[0].ability.url;
      // return Promise này để chuỗi .then bên ngoài CHỜ nó xong trước khi đi tiếp
      return fetch(abilityUrl)
        // BƯỚC 3a: Kiểm tra phản hồi từ API Ability
        .then(function (response) {
          // Nếu lỗi thì ném lỗi -> cũng rơi về .catch chung ở dưới
          if (!response.ok) throw new Error('Không lấy được dữ liệu Ability');
          // Chuyển JSON Ability thành object JS
          return response.json();
        })
        // BƯỚC 3b: Đã có cả pokemon lẫn ability -> vẽ lên giao diện
        .then(function (ability) {
          renderPokemon(pokemon, ability);
        });
    })
    // BƯỚC 4: Xử lý lỗi
    .catch(function (error) {
      console.error(error);
      // Khôi phục ảnh Poké Ball lúc đầu
      display.innerHTML = '<div class="pokemon-image-start"><img></div>';
      // Đưa 5 ô thông tin về dạng "_____"
      clearInfo();
      // Thông báo cho người dùng biết cần thử lại
      alert('Sorry bro! Not found pokemon. Try Again');
    });
});
