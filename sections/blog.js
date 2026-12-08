"use strict";
const articles = [
  {
    title: "Rahasia Kentang Goreng Crispy",
    category: "Kitchen secrets",
    image: "photo-1573080496219-bb080dd4f877",
    summary: "Tips sederhana membuat kentang goreng yang renyah di luar dan lembut di dalam.",
    body: [
      "Kentang goreng yang pas punya dua kejutan: bagian luar yang renyah dan bagian dalam yang lembut. Rahasianya dimulai dari memilih kentang yang tepat dan memotongnya dengan ukuran seragam agar matang merata.",
      "Sebelum digoreng, bilas potongan kentang untuk mengurangi pati di permukaannya, lalu keringkan sampai benar-benar tidak basah. Goreng dalam minyak panas dengan porsi kecil supaya suhu minyak tetap stabil.",
      "Terakhir, bumbui selagi masih hangat. Di QuickBite, kami menyajikannya fresh agar setiap gigitan tetap renyah dan penuh rasa."
    ]
  },
  {
    title: "Burger Lezat untuk Semua",
    category: "Food & friends",
    image: "photo-1568901346375-23c9450c58cd",
    summary: "Kenapa burger selalu jadi pilihan seru untuk kumpul dan merayakan momen kecil.",
    body: [
      "Burger punya cara sederhana untuk membuat semua orang tersenyum. Roti lembut, isian gurih, sayuran segar, dan saus favorit bisa dirangkai jadi gigitan yang terasa personal.",
      "Kuncinya adalah keseimbangan: patty yang juicy, topping yang segar, dan roti yang nyaman digenggam. Kamu bisa memilih klasik atau menambahkan keju untuk sentuhan creamy.",
      "Nikmati bersama teman, keluarga, atau sebagai hadiah kecil untuk diri sendiri. Momen biasa pun jadi terasa lebih spesial."
    ]
  },
  {
    title: "Manfaat Ayam untuk Tubuh",
    category: "Good to know",
    image: "photo-1626082927389-6cd097cdc6ec",
    summary: "Yuk kenali kandungan protein ayam sebagai bagian dari menu yang seimbang.",
    body: [
      "Ayam merupakan sumber protein yang banyak disukai dan mudah dipadukan ke dalam beragam hidangan. Protein membantu memenuhi kebutuhan nutrisi harian sebagai bagian dari pola makan yang seimbang.",
      "Cara pengolahan dan ukuran porsi ikut menentukan pilihan menu. Nikmati ayam bersama sayuran atau sumber serat lainnya agar hidangan terasa lebih lengkap.",
      "Yang paling penting, pilih makanan yang kamu sukai dan nikmati dengan mindful. Makan enak memang paling seru saat jadi bagian dari momen bahagia."
    ]
  }
];

function renderArticles() {
  document.getElementById("blog-grid").innerHTML = articles.map((article, index) => `
    <article class="blog-card reveal">
      <a href="blog.html" class="blog-image" data-article="${index}" aria-label="Baca artikel ${article.title}">
        <img src="${imageUrl(article.image, 850)}" alt="${article.title}" loading="lazy">
      </a>
      <div class="blog-card-content">
        <span class="blog-meta">${article.category} <span>· 3 min read</span></span>
        <h3>${article.title}</h3>
        <p>${article.summary}</p>
        <button class="read-more" type="button" data-article="${index}">Read More <span>→</span></button>
      </div>
    </article>`).join("");
  observeReveals("#blog");
}

function showArticle(index) {
  const article = articles[index];
  if (!article) return;
  openDialog(`
    <img class="dialog-image" src="${imageUrl(article.image, 1100)}" alt="${article.title}">
    <article class="dialog-body article-body">
      <span class="dialog-category">${article.category} · 3 min read</span>
      <h2 id="detail-title">${article.title}</h2>
      ${article.body.map((paragraph) => `<p>${paragraph}</p>`).join("")}
    </article>`, "article");
}

document.getElementById("blog-grid").addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-article]");
  if (!trigger) return;
  event.preventDefault();
  showArticle(Number(trigger.dataset.article));
});
renderArticles();