const edition = document.querySelector("#edition");
const weightSelect = document.querySelector("#weight");
const copy = document.querySelector("#copy");
const size = document.querySelector("#size");
const preview = document.querySelector("#preview");
const status = document.querySelector("#font-status");
const samples = document.querySelector("#samples");
const sizeValue = document.querySelector("#size-value");

const editions = {
  sc: {
    family: "Yongle Web SC",
    lang: "zh-CN",
    samples: ["永乐大典", "《永樂大典》凡例：古今書籍悉歸一統", "龍鳳龜麟鬱鑿齉爨矗疊鼉", "一人千手，日理万机。太行山崖螺蚌壳卵石带", "落霞与孤鹜齐飞，秋水共长天一色", "凿壁借光，直道而行。", "“永乐” [v2.5.0] 24/48/96px 2026"],
  },
  latin: {
    family: "Yongle Web Latin",
    lang: "en",
    samples: ["Yongle", "The Art of Type", "Aa Bb Cc 0123456789", '"Light & Shadow"'],
  },
};
const supported = Object.fromEntries(Object.entries(coverage).map(([id, chars]) => [id, new Set(chars)]));
const loaded = new Map();
let custom = false;
let updateId = 0;

function updateSize() {
  preview.style.setProperty("--specimen-size", size.value + "px");
  sizeValue.value = size.value + " px";
}

async function updatePreview() {
  const id = ++updateId;
  const key = edition.value;
  const wght = key === "sc" && weightSelect ? weightSelect.value : "400";
  const cacheKey = key + ":" + wght;
  const current = editions[key];
  preview.dataset.edition = key;
  preview.style.fontWeight = wght;
  preview.lang = current.lang;
  preview.textContent = copy.value;
  status.textContent = "正在加载字体…";
  if (!loaded.has(cacheKey)) {
    const request = document.fonts.load(wght + ' 36px "' + current.family + '"', current.samples[0])
      .then(faces => faces.some(face => face.status === "loaded"))
      .catch(() => false);
    loaded.set(cacheKey, request);
  }
  if (!(await loaded.get(cacheKey))) {
    loaded.delete(cacheKey);
    if (id === updateId) status.textContent = "字体加载失败，请刷新页面重试。";
    return;
  }
  if (id !== updateId) return;
  const missing = [...new Set([...copy.value].filter(char => !/\s/u.test(char) && !supported[key].has(char)))];
  status.textContent = missing.length
    ? "字体已加载。以下字符使用系统字体：" + missing.slice(0, 12).join(" ") + (missing.length > 12 ? " 等" : "")
    : "字体已加载";
}

function updateEdition() {
  const choices = editions[edition.value].samples;
  if (!custom) copy.value = choices[0];
  samples.replaceChildren(...choices.map(sample => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = sample;
    button.addEventListener("click", () => {
      custom = false;
      copy.value = sample;
      updatePreview();
    });
    return button;
  }));
  updatePreview();
}

edition.addEventListener("change", updateEdition);
if (weightSelect) {
  weightSelect.addEventListener("change", updatePreview);
}
copy.addEventListener("input", () => {
  custom = true;
  updatePreview();
});
size.addEventListener("input", updateSize);
document.querySelectorAll("[data-size]").forEach(button => {
  button.addEventListener("click", () => {
    size.value = button.dataset.size;
    updateSize();
  });
});
updateSize();
updateEdition();
