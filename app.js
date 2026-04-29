/**
 * 赤屋根の小さなお店 - アプリケーションロジック
 */

// --- 商品データ ---
const products = [
    { id: 1, type: 'image', name: '綺麗な風景の絵', price: '1,000 円', contentUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f0f4e6"/><text x="50" y="65" font-size="50" text-anchor="middle">🏞️</text></svg>', description: 'どこか懐かしい、穏やかな風を感じる風景画です。お部屋に飾ると心が落ち着きます。' },
    { id: 2, type: 'video', name: '面白いアニメーション', price: '2,500 円', contentUrl: '', description: '不思議な生き物たちが動き回る、ちょっとおかしなショートアニメーション作品。' },
    { id: 3, type: 'audio', name: '心地よい音楽', price: '500 円', contentUrl: '', description: '木漏れ日の中で聴きたくなるような、温かいアコースティックギターのメロディ。' },
    { id: 4, type: 'image', name: '猫のポートレート', price: '1,200 円', contentUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f0f4e6"/><text x="50" y="65" font-size="50" text-anchor="middle">🐱</text></svg>', description: 'じっとこちらを見つめる猫の絵。きまぐれな表情がとても可愛らしい一枚です。' },
    { id: 5, type: 'audio', name: '波の音', price: '300 円', contentUrl: '', description: '静かな夜の海辺で録音された、ゆったりとした波の音。作業用や睡眠導入に最適。' },
];

// --- アセットパス ---
const ASSETS = {
    frame: 'assets/wooden_frame_1777182925210.png',
    monitor: 'assets/retro_monitor_1777182949753.png',
    radio: 'assets/retro_radio_1777182963080.png'
};

// --- DOM 要素 ---
const entranceScreen = document.getElementById('entrance-screen');
const interiorScreen = document.getElementById('interior-screen');
const loginModal = document.getElementById('login-modal');
const doorButton = document.getElementById('door-button');
const closeModalBtn = document.getElementById('close-modal');
const loginForm = document.getElementById('login-form');
const logoutButton = document.getElementById('logout-button');
const productList = document.getElementById('product-list');
const productTemplate = document.getElementById('product-template');
const userEmailSpan = document.getElementById('user-email');
const userWalletSpan = document.getElementById('user-wallet');
const tokenBalanceSpan = document.getElementById('token-balance');
const userTokensBtn = document.getElementById('user-tokens-btn');

// レビュー用DOM
const reviewModal = document.getElementById('review-modal');
const closeReviewModalBtn = document.getElementById('close-review-modal');
const reviewProductName = document.getElementById('review-product-name');
const reviewsList = document.getElementById('reviews-list');
const reviewForm = document.getElementById('review-form');
const reviewTextInput = document.getElementById('review-text');

// --- 状態管理 ---
let currentUser = {
    email: '',
    walletAddress: '',
    tokens: 0,
    purchasedProducts: []
};

// --- ウォレットアドレス生成モック ---
function generateMockWalletAddress() {
    const chars = '0123456789abcdef';
    let addr = '0x';
    for(let i=0; i<40; i++) {
        addr += chars[Math.floor(Math.random() * chars.length)];
    }
    return addr;
}

let currentReviewProductId = null;
let isPointsMode = false;



// --- レビューデータ（モック） ---
const mockReviews = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: []
};

// --- イベントリスナー設定 ---
function initApp() {
    // 前回のメールアドレスを復元
    const savedEmail = localStorage.getItem('savedShopEmail');
    if (savedEmail) {
        document.getElementById('email-input').value = savedEmail;
    }

    const btnStoreIntro = document.getElementById('btn-store-intro');
    const btnOwnerProfile = document.getElementById('btn-owner-profile');

    if (btnStoreIntro) {
        btnStoreIntro.addEventListener('click', () => {
            alert('【お店の紹介】\nこのお店についての紹介画面に遷移します。（モック表示）');
        });
    }
    if (btnOwnerProfile) {
        btnOwnerProfile.addEventListener('click', () => {
            alert('【店主のプロフィール】\n店主のプロフィール画面に遷移します。（モック表示）');
        });
    }

    // お店の入り口（ドア）をクリック
    doorButton.addEventListener('click', () => {
        loginModal.classList.remove('hidden');
    });

    // モーダルを閉じる
    closeModalBtn.addEventListener('click', () => {
        loginModal.classList.add('hidden');
    });

    closeReviewModalBtn.addEventListener('click', () => {
        reviewModal.classList.add('hidden');
    });

    // レビュー送信
    reviewForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = reviewTextInput.value;
        const ratingInput = document.querySelector('input[name="rating"]:checked');
        const rating = ratingInput ? parseInt(ratingInput.value) : 5; // デフォルト5
        
        if (text && currentReviewProductId) {
            mockReviews[currentReviewProductId].unshift({
                author: "匿名さん",
                rating: rating,
                text: text
            });
            reviewTextInput.value = '';
            // 星の選択をリセット
            if (ratingInput) ratingInput.checked = false;
            
            // リストを再描画
            renderReviews(currentReviewProductId);
        }
    });

    // ログインフォーム送信（入店）
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email-input').value;
        if (email) {
            // 次回のためにメールアドレスをブラウザに保存
            localStorage.setItem('savedShopEmail', email);
            currentUser.email = email;
            currentUser.walletAddress = generateMockWalletAddress();
            currentUser.tokens = 0; // 初期値
            currentUser.purchasedProducts = []; // 初期化
            
            // ヘッダーに反映
            userEmailSpan.textContent = currentUser.email;
            // アドレスは長すぎるので省略表示
            userWalletSpan.textContent = `${currentUser.walletAddress.substring(0, 6)}...${currentUser.walletAddress.substring(38)}`;
            tokenBalanceSpan.textContent = currentUser.tokens;
            
            enterShop();
        }
    });

    // お店を出る
    logoutButton.addEventListener('click', () => {
        exitShop();
    });

    // ポイント購入モードの切り替え
    userTokensBtn.addEventListener('click', () => {
        isPointsMode = !isPointsMode;
        renderProducts();
    });

    // 初期状態のレンダリング
    renderProducts();
}

// --- 画面遷移ロジック ---
function enterShop() {
    // モーダルを閉じる
    loginModal.classList.add('hidden');
    
    // 入り口画面を隠す
    entranceScreen.classList.remove('active');
    
    // 背景色を変更
    document.body.classList.add('interior-mode');
    
    // 店内画面を表示
    setTimeout(() => {
        entranceScreen.classList.add('hidden');
        interiorScreen.classList.remove('hidden');
        // 少し遅延させてフェードイン
        setTimeout(() => {
            interiorScreen.classList.add('active');
        }, 50);
    }, 500); // fade out transition time
}

function exitShop() {
    // 店内画面を隠す
    interiorScreen.classList.remove('active');
    
    // 背景色を戻す
    document.body.classList.remove('interior-mode');
    
    setTimeout(() => {
        interiorScreen.classList.add('hidden');
        entranceScreen.classList.remove('hidden');
        // 少し遅延させてフェードイン
        setTimeout(() => {
            entranceScreen.classList.add('active');
        }, 50);
    }, 500);
}

// --- 商品レンダリングロジック ---
function renderProducts() {
    productList.innerHTML = '';
    
    const productsToShow = isPointsMode 
        ? products.filter(p => {
              const priceNumber = parseInt(p.price.replace(/,/g, '').replace(' 円', ''));
              return currentUser.tokens >= priceNumber;
          })
        : products;

    if (isPointsMode && productsToShow.length === 0) {
        productList.innerHTML = '<p style="grid-column: 1/-1; text-align: center; font-weight: bold; color: #888; font-size: 1.2rem; padding: 40px;">現在、手持ちのポイントで購入できる商品はありません。<br><br>※もう一度ポイント表示をクリックすると通常モードに戻ります。</p>';
        return;
    }

    productsToShow.forEach(product => {
        // テンプレートを複製
        const clone = productTemplate.content.cloneNode(true);
        const card = clone.querySelector('.product-card');
        const wrapperImg = clone.querySelector('.product-wrapper-img');
        const contentDiv = clone.querySelector('.product-content');
        const priceValue = clone.querySelector('.price-value');
        const descriptionText = clone.querySelector('.product-description');
        const purchaseBtn = clone.querySelector('.purchase-button');
        const previewBtn = clone.querySelector('.preview-button');
        const reviewBtn = clone.querySelector('.review-button');
        
        card.dataset.type = product.type;
        priceValue.textContent = product.price;
        descriptionText.textContent = product.description;
        
        // タイプに応じて外枠の画像と中身を設定
        if (product.type === 'image') {
            wrapperImg.src = ASSETS.frame;
            wrapperImg.alt = "額縁";
            const img = document.createElement('img');
            img.src = product.contentUrl;
            img.alt = product.name;
            contentDiv.appendChild(img);
            
            // プレビューボタン設定
            previewBtn.textContent = '大きく見る';
            previewBtn.classList.remove('hidden');
            previewBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                alert(`「${product.name}」の拡大表示を開きます（モック）`);
            });
            
        } else if (product.type === 'video') {
            wrapperImg.src = ASSETS.monitor;
            wrapperImg.alt = "レトロモニター";
            const icon = document.createElement('span');
            icon.textContent = '▶'; // 再生ボタンのモック
            contentDiv.appendChild(icon);
            
            // プレビューボタン設定
            previewBtn.textContent = 'お試し視聴';
            previewBtn.classList.remove('hidden');
            previewBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                alert(`「${product.name}」のプレビュー動画を再生します（モック）`);
            });
            
        } else if (product.type === 'audio') {
            wrapperImg.src = ASSETS.radio;
            wrapperImg.alt = "ラジカセ";
            // 音声は外枠だけで表現
            
            // プレビューボタン設定
            previewBtn.textContent = 'お試し視聴';
            previewBtn.classList.remove('hidden');
            previewBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                alert(`「${product.name}」のプレビュー音声を再生します（モック）`);
            });
        }
        
        // クリックイベント（購買導線のモック）
        const priceNumber = parseInt(product.price.replace(/,/g, '').replace(' 円', ''));

        if (isPointsMode) {
            purchaseBtn.innerHTML = `ポイントで購入 <br><small style="font-size: 0.7em;">(${priceNumber} pt)</small>`;
            purchaseBtn.style.backgroundColor = '#e0c88b';
            purchaseBtn.style.color = '#5c4a3d';
            purchaseBtn.style.boxShadow = '0 3px 0 #b3a06f';
        } else {
            purchaseBtn.innerHTML = 'Stripeで購入 <br><small style="font-size: 0.7em;">(NFT発行)</small>';
            purchaseBtn.style.backgroundColor = '';
            purchaseBtn.style.color = '';
            purchaseBtn.style.boxShadow = '';
        }

        purchaseBtn.addEventListener('click', (e) => {
            e.stopPropagation();

            if (isPointsMode) {
                const confirmPurchase = confirm(`「${product.name}」を ${priceNumber} ポイントで購入しますか？`);
                if (confirmPurchase) {
                    if (currentUser.tokens >= priceNumber) {
                        currentUser.tokens -= priceNumber;
                        tokenBalanceSpan.textContent = currentUser.tokens;
                        
                        if (!currentUser.purchasedProducts.includes(product.id)) {
                            currentUser.purchasedProducts.push(product.id);
                        }
                        
                        alert(`ありがとうございます！\n\n🎉 ポイントで「${product.name}」を購入しました！\n（あなたのウォレットにアイテムが追加されました）`);
                        // 買えなくなった商品が出た場合に備えて再描画
                        renderProducts();
                    } else {
                        alert('ポイントが不足しています。');
                    }
                }
            } else {
                const confirmPurchase = confirm(`「${product.name}」を購入しますか？\n価格: ${product.price}\n\n※Stripeの決済画面へ遷移します（モック）`);
                if (confirmPurchase) {
                    // 購入状態を記録
                    if (!currentUser.purchasedProducts.includes(product.id)) {
                        currentUser.purchasedProducts.push(product.id);
                    }

                    // 金額からポイント（10%）を計算
                    const earnedPoints = Math.floor(priceNumber * 0.1);

                    // 購入成功とNFTミントのシミュレーション
                    alert('ありがとうございます！\n\nStripeでのクレジットカード決済が完了しました！\n裏側でPolygonブロックチェーン上にNFTを発行しています...');
                    setTimeout(() => {
                        currentUser.tokens += earnedPoints; 
                        tokenBalanceSpan.textContent = currentUser.tokens;
                        alert(`🎉 NFTの発行が完了しました！\nあなたのウォレット（${currentUser.walletAddress.substring(0, 6)}...）にアイテムが追加され、購入特典として ${earnedPoints} ポイントが付与されました。`);
                    }, 1500);
                }
            }
        });
        
        // 感想ボタンイベント
        reviewBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            openReviewModal(product);
        });
        
        productList.appendChild(clone);
    });
}

// --- レビューロジック ---
function openReviewModal(product) {
    currentReviewProductId = product.id;
    reviewProductName.textContent = `「${product.name}」の感想`;
    renderReviews(product.id);
    
    // 購入者のみ感想を投稿可能にする
    const reviewFormContainer = document.getElementById('review-form-container');
    const reviewRestrictionMsg = document.getElementById('review-restriction-msg');
    
    if (currentUser.purchasedProducts && currentUser.purchasedProducts.includes(product.id)) {
        reviewFormContainer.classList.remove('hidden');
        reviewRestrictionMsg.classList.add('hidden');
    } else {
        reviewFormContainer.classList.add('hidden');
        reviewRestrictionMsg.classList.remove('hidden');
    }
    
    reviewModal.classList.remove('hidden');
}

function renderReviews(productId) {
    reviewsList.innerHTML = '';
    const reviews = mockReviews[productId] || [];
    
    if (reviews.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'まだ感想はありません。最初の感想を書いてみましょう！';
        li.style.textAlign = 'center';
        li.style.color = '#888';
        li.style.padding = '20px 0';
        reviewsList.appendChild(li);
        return;
    }
    
    reviews.forEach(review => {
        const li = document.createElement('li');
        li.className = 'review-item';
        
        // 星の文字列を生成（例: 5 -> ★★★★★）
        const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
        
        li.innerHTML = `
            <div class="review-header">
                <span class="review-author">${review.author}</span>
                <span class="review-rating">${stars}</span>
            </div>
            <div class="review-content">${review.text}</div>
        `;
        reviewsList.appendChild(li);
    });
}

// アプリの初期化を実行
document.addEventListener('DOMContentLoaded', initApp);
