// @todo: напишите здесь код парсера

function parsePage() {
    // Шаг 1
    const lang = document.documentElement.lang;
    const titleText = document.title.split(' — ')[0].trim();
    const keywordsMeta = document.querySelector('meta[name="keywords"]').content;
    const keywordsContent = keywordsMeta.split(',').map(s => s.trim());
    const des = document.querySelector('meta[name="description"]').content;

    const ogTags = document.querySelectorAll('meta[property^="og:"]');
    const opengraph = {};
    for (let i = 0; i < ogTags.length; i++) {
        const tag = ogTags[i];
        const property = tag.getAttribute('property');
        const content = tag.getAttribute('content');
        const key = property.substring(3);
        let value = content;
        if (key === 'title') {
            value = content.split(' — ')[0].trim();
        }
        opengraph[key] = value;
    }
    // Шаг 2
    const prodID = document.querySelector('[data-id]');
    const ID = prodID.dataset.id;
    const prodName = document.querySelector('h1');
    const name = prodName.textContent.trim();
    const like = document.querySelector('.like');
    let isLikedValue;
    if (like.classList.contains('active')) {
        isLikedValue = true;
    }
    else {
        isLikedValue = false;
    }

    const allTags = document.querySelector('.tags');
    const category = [];
    const label = [];
    const discount = [];
    if (allTags) {
        const spans = allTags.querySelectorAll('span');

        for (let i = 0; i < spans.length; i++) {
            const span = spans[i];
            const text = span.textContent.trim();

            if (span.classList.contains('green')) {
            category.push(text);
            } else if (span.classList.contains('blue')) {
            label.push(text);
            } else if (span.classList.contains('red')) {
            discount.push(text);
            }
        }
        }
    const resultTags = {
        category: category,
        label: label,
        discount: discount
    };

    const priceElement = document.querySelector('.price');
    const priceText = priceElement.textContent.trim();
    const priceValue = priceText.substring(1);
    const newPrice = parseInt(priceValue, 10);

    const oldpriceElement = document.querySelector('.price span');
    const oldpriceText = oldpriceElement.textContent.trim();
    const oldpriceValue = oldpriceText.substring(1);
    const oldPrice = parseInt(oldpriceValue, 10);

    let sale = oldPrice - newPrice;
    let percentage = (sale / oldPrice) * 100;
    let discountResult = percentage.toFixed(2) + '%';

    const fullText = priceElement ? priceElement.textContent : '';
    let currencySymbol = '';
    if (fullText.includes('$')) {
        currencySymbol = '$';
    } else if (fullText.includes('€')) {
        currencySymbol = '€';
    } else if (fullText.includes('₽')) {
        currencySymbol = '₽';
    }
    let currencyCode = '';
    if (currencySymbol === '$') {
        currencyCode = 'USD';
    } else if (currencySymbol === '€') {
        currencyCode = 'EUR';
    } else if (currencySymbol === '₽') {
        currencyCode = 'RUB';
    }

    const descElement = document.querySelector('.description');
    const clone = descElement.cloneNode(true);
    function removeAllAttributes(element) {
    while (element.attributes.length > 0) {
        element.removeAttribute(element.attributes[0].name);
    }
    for (let child of element.children) {
        removeAllAttributes(child);
    }
    }
    removeAllAttributes(clone);
    const cleanHtml = clone.innerHTML.trim();

    const properties = {};
    const items = document.querySelectorAll('.properties li');
    for (const li of items) {
    const [keyEl, valueEl] = li.querySelectorAll('span');
    if (keyEl && valueEl) {
        properties[keyEl.textContent.trim()] = valueEl.textContent.trim();
    }
    }

    const thumbnailImages = document.querySelectorAll('.preview nav img');
    const images = [];
    for (let i = 0; i < thumbnailImages.length; i++) {
        const img = thumbnailImages[i];

        const preview = img.src;
        const full = img.dataset.src;
        const alt = img.alt;

        images.push({
            preview: preview,
            full: full,
            alt: alt
        });
    }

    // Шаг 3
    const cards = document.querySelectorAll('.suggested article');
    const suggested = [];
    for (const card of cards) {
        const name = card.querySelector('h3').textContent.trim();
        const description = card.querySelector('p').textContent.trim();
        const imgElement = card.querySelector('img');
        const imageUrl = imgElement.src;
        const priceText = card.querySelector('b').textContent.trim();
        const totalPrice = priceText.substring(1);
        const currencySymbol = priceText[0];
        let currencySuggested;
        if (currencySymbol === '$') currencySuggested = 'USD';
        else if (currencySymbol === '€') currencySuggested = 'EUR';
        else if (currencySymbol === '₽') currencySuggested = 'RUB';
        else currencySuggested = '';

        suggested.push({
            name: name,
            description: description,
            image: imageUrl,
            price: totalPrice,
            currency: currencySuggested
        });
    }

    // Шаг 4
    const reviewsAll = document.querySelectorAll('.reviews article');
    const reviews = [];
    for (const rew of reviewsAll) {
        const title = rew.querySelector('h3').textContent.trim();
        const description = rew.querySelector('p').textContent.trim();
        const dateText = rew.querySelector('.author i').textContent.trim();
        const [day, month, year] = dateText.split('/');
        const formattedDate = `${day}.${month}.${year}`;
        const ratingElement = rew.querySelector('.rating');
        const filledStars = ratingElement.querySelectorAll('.filled');
        const ratingValue = filledStars.length;
        const authorElement = rew.querySelector('.author');
        const authorAvatar = authorElement.querySelector('img').src;
        const authorName = authorElement.querySelector('span').textContent.trim();

        reviews.push({
            rating: ratingValue,
            author: {avatar: authorAvatar, name: authorName},
            title: title,
            description: description,
            date: formattedDate
        });
    }


    return {
        meta: {title: titleText, description: des, keywords: keywordsContent, language: lang, opengraph: opengraph},
        product: {id: ID, name: name, isLiked: isLikedValue, tags: resultTags, price: newPrice, oldPrice: oldPrice, 
            discount: sale, discountPercent: discountResult, currency: currencyCode, properties: properties, description: cleanHtml, images: images},
        suggested: suggested,
        reviews: reviews
    };
}

window.parsePage = parsePage;

