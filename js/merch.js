/* Merch page product stage. */
(function () {
  "use strict";
  var products = [
    {
      word: "Sticker",
      name: "TST R002 Badge Sticker",
      price: "$5.29",
      desc: "The round TideInTheCity badge in black, white and orange. Slap it on your laptop, toolbox or water bottle.",
      href: "https://tideinthecity-shop.fourthwall.com/products/tst-r002-badge-sticker",
      img: "images/merch-badge-sticker.jpg",
      webp: "images/merch-badge-sticker.webp",
      alt: "Round TideInTheCity badge sticker in black, white and orange with an orange e-bike"
    },
    {
      word: "Tee",
      name: "Tide in the City Wordmark Tee",
      price: "$28",
      desc: "Soft, lightweight black tee with the brush Tide in the City wordmark across the chest. Made for long rides and late streams.",
      href: "https://tideinthecity-shop.fourthwall.com/products/tide-in-the-city-wordmark-tee",
      img: "images/merch-wordmark-tee.jpg",
      webp: "images/merch-wordmark-tee.webp",
      alt: "Black tee with the brush Tide in the City wordmark across the chest"
    },
    {
      word: "Hoodie",
      name: "Ride Safe Hoodie",
      price: "$55",
      desc: "Heavyweight black hoodie with the badge on the chest and a big wordmark plus #RIDESAFE on the back. For cold Portland nights and rideout meetups.",
      href: "https://tideinthecity-shop.fourthwall.com/products/ride-safe-hoodie",
      img: "images/merch-ride-safe-hoodie.jpg",
      webp: "images/merch-ride-safe-hoodie.webp",
      alt: "Black Ride Safe Hoodie with the TideInTheCity badge on the chest"
    },
    {
      word: "Beanie",
      name: "Badge Beanie",
      price: "$25",
      desc: "Cuffed black beanie with the embroidered TideInTheCity badge. Fits under a hood, not under a helmet.",
      href: "https://tideinthecity-shop.fourthwall.com/products/badge-beanie",
      img: "images/merch-badge-beanie.jpg",
      webp: "images/merch-badge-beanie.webp",
      alt: "Cuffed black Badge Beanie with the embroidered TideInTheCity badge"
    }
  ];

  var index = 0;
  var word = document.getElementById("merch-word");
  var name = document.getElementById("merch-name");
  var price = document.getElementById("merch-price");
  var desc = document.getElementById("merch-desc");
  var buy = document.getElementById("merch-buy");
  var image = document.getElementById("merch-image");
  var featureLink = document.querySelector("#merch-feature > a");
  var thumbs = document.querySelectorAll(".merch-thumb");
  if (!image || !buy) return;

  function show(i) {
    index = (i + products.length) % products.length;
    var p = products[index];
    if (word) word.textContent = p.word;
    if (name) name.textContent = p.name;
    if (price) price.textContent = p.price;
    if (desc) desc.textContent = p.desc;
    buy.href = p.href;
    if (featureLink) featureLink.href = p.href;
    image.src = p.img;
    image.alt = p.alt;
    var source = image.parentNode.querySelector("source");
    if (source) source.srcset = p.webp;
    thumbs.forEach(function (btn, n) {
      btn.setAttribute("aria-selected", n === index ? "true" : "false");
    });
  }

  thumbs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      show(Number(btn.getAttribute("data-index")));
    });
  });
  var prev = document.getElementById("merch-prev");
  var next = document.getElementById("merch-next");
  if (prev) prev.addEventListener("click", function () { show(index - 1); });
  if (next) next.addEventListener("click", function () { show(index + 1); });
})();
