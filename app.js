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

// --- イベントリスナー設定 ---
function initApp() {
    // お店の入り口（ドア）をクリック
    doorButton.addEventListener('click', () => {
        loginModal.classList.remove('hidden');
    });

    // モーダルを閉じる
    closeModalBtn.addEventListener('click', () => {
        loginModal.classList.add('hidden');
    });

    // ログインフォーム送信（入店）
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email-input').value;
        if (email) {
            enterShop();
        }
    });

    // お店を出る
    logoutButton.addEventListener('click', () => {
        exitShop();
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
    
    products.forEach(product => {
        // テンプレートを複製
        const clone = productTemplate.content.cloneNode(true);
        const card = clone.querySelector('.product-card');
        const wrapperImg = clone.querySelector('.product-wrapper-img');
        const contentDiv = clone.querySelector('.product-content');
        const priceValue = clone.querySelector('.price-value');
        const descriptionText = clone.querySelector('.product-description');
        const purchaseBtn = clone.querySelector('.purchase-button');
        const previewBtn = clone.querySelector('.preview-button');
        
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
        purchaseBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            alert(`「${product.name}」を購入しますか？\n価格: ${product.price}\n\n※Web3決済（メタマスク等）の実装予定箇所`);
        });
        
        productList.appendChild(clone);
    });
}

// アプリの初期化を実行
document.addEventListener('DOMContentLoaded', initApp);
