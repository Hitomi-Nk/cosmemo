const { useState, useEffect, useMemo } = React;

// --- Icons ---
const IconList = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
);
const IconPlus = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);
const IconSearch = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
);

// --- Components ---

const Header = () => (
    <header className="header">
        <h1>cosmemo</h1>
    </header>
);

const Nav = ({ currentView, setView }) => (
    <nav className="nav">
        <button
            className={`nav-button ${currentView === 'list' ? 'active' : ''}`}
            onClick={() => setView('list')}
        >
            <IconList /> My List
        </button>
        <button
            className={`nav-button ${currentView === 'record' ? 'active' : ''}`}
            onClick={() => setView('record')}
        >
            <IconPlus /> Record
        </button>
        <button
            className={`nav-button ${currentView === 'analyze' ? 'active' : ''}`}
            onClick={() => setView('analyze')}
        >
            <IconSearch /> Analyze
        </button>
    </nav>
);

const ProductCard = ({ item }) => {
    const isGood = item.rating === 'good';
    const dateStr = new Date(item.date).toLocaleDateString('ja-JP');

    return (
        <div className="card fade-in">
            <div className="card-header">
                <span className="card-subtitle">{item.brand}</span>
                <span style={{ color: isGood ? 'var(--color-success)' : 'var(--color-warning)', fontWeight: 'bold', fontSize: '12px' }}>
                    {isGood ? '● 合う' : '× 合わない'}
                </span>
            </div>
            <div className="card-title">{item.name}</div>
            <div className="card-subtitle" style={{ marginTop: '8px' }}>
                購入日: {dateStr}
            </div>
            {item.notes && (
                <div style={{ marginTop: '8px', fontSize: '12px', color: '#666' }}>
                    {item.notes}
                </div>
            )}
        </div>
    );
};

const MyList = ({ history }) => {
    if (history.length === 0) {
        return (
            <div className="text-center text-muted fade-in" style={{ marginTop: '40px' }}>
                <p>まだ記録がありません。</p>
                <p style={{ fontSize: '12px', marginTop: '8px' }}>Recordタブから登録してみましょう。</p>
            </div>
        );
    }

    return (
        <div className="fade-in">
            {history.slice().reverse().map((item) => (
                <ProductCard key={item.id} item={item} />
            ))}
        </div>
    );
};

const RecordForm = ({ onSave, setView }) => {
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [customName, setCustomName] = useState('');
    const [rating, setRating] = useState('good');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [notes, setNotes] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    // Filter DB
    const filteredProducts = useMemo(() => {
        if (!searchTerm) return [];
        return PRODUCTS_DB.filter(p =>
            p.name.includes(searchTerm) || p.brand.includes(searchTerm)
        );
    }, [searchTerm]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const productData = selectedProduct || { name: customName, brand: 'Unknown', ingredients: [] };

        if (!productData.name) return;

        const newRecord = {
            id: Date.now(),
            ...productData,
            rating,
            date,
            notes
        };

        onSave(newRecord);
        setView('list');
    };

    return (
        <div className="fade-in">
            <form onSubmit={handleSubmit}>

                {/* Product Selection */}
                <div className="form-group">
                    <label className="label">商品を選択</label>
                    {!selectedProduct ? (
                        <>
                            <input
                                className="input"
                                placeholder="商品名で検索..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            {filteredProducts.length > 0 && (
                                <div style={{ border: '1px solid #eee', borderRadius: '8px', marginTop: '4px', maxHeight: '150px', overflowY: 'auto' }}>
                                    {filteredProducts.map(p => (
                                        <div
                                            key={p.id}
                                            style={{ padding: '8px', borderBottom: '1px solid #eee', cursor: 'pointer', fontSize: '14px' }}
                                            onClick={() => { setSelectedProduct(p); setSearchTerm(''); }}
                                        >
                                            {p.brand} - {p.name}
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div style={{ marginTop: '8px', fontSize: '12px', color: '#888' }}>
                                または
                                <input
                                    className="input"
                                    style={{ marginTop: '4px' }}
                                    placeholder="商品名を直接入力"
                                    value={customName}
                                    onChange={(e) => setCustomName(e.target.value)}
                                />
                            </div>
                        </>
                    ) : (
                        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <div className="card-subtitle">{selectedProduct.brand}</div>
                                <div className="card-title">{selectedProduct.name}</div>
                            </div>
                            <button
                                type="button"
                                className="btn-secondary"
                                style={{ width: 'auto', padding: '4px 8px', fontSize: '12px' }}
                                onClick={() => setSelectedProduct(null)}
                            >
                                変更
                            </button>
                        </div>
                    )}
                </div>

                {/* Rating */}
                <div className="form-group">
                    <label className="label">相性</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                            type="button"
                            className={`btn ${rating === 'good' ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ backgroundColor: rating === 'good' ? 'var(--color-success)' : 'white', color: rating === 'good' ? 'white' : 'var(--color-text-primary)' }}
                            onClick={() => setRating('good')}
                        >
                            合う
                        </button>
                        <button
                            type="button"
                            className={`btn ${rating === 'bad' ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ backgroundColor: rating === 'bad' ? 'var(--color-warning)' : 'white', color: rating === 'bad' ? 'white' : 'var(--color-text-primary)' }}
                            onClick={() => setRating('bad')}
                        >
                            合わない
                        </button>
                    </div>
                </div>

                {/* Date */}
                <div className="form-group">
                    <label className="label">購入日</label>
                    <input
                        type="date"
                        className="input"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </div>

                {/* Notes */}
                <div className="form-group">
                    <label className="label">メモ</label>
                    <textarea
                        className="textarea"
                        placeholder="使用感などを記録..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                    />
                </div>

                <button type="submit" className="btn btn-primary">保存する</button>
            </form>
        </div>
    );
};

const IngredientAnalyzer = ({ history }) => {
    const [text, setText] = useState('');
    const [result, setResult] = useState(null);

    // Extract "Bad" ingredients from history
    const badIngredients = useMemo(() => {
        const ingredients = new Set();
        history.forEach(item => {
            if (item.rating === 'bad' && item.ingredients) {
                item.ingredients.forEach(ing => ingredients.add(ing));
            }
        });
        return ingredients;
    }, [history]);

    const handleAnalyze = () => {
        if (!text.trim()) return;

        // Normalize text: split by commas, newlines, spaces
        const inputs = text.split(/[,、\n\s]+/).filter(s => s.length > 1); // Filter short noise

        const matches = inputs.filter(ing => badIngredients.has(ing));

        setResult({
            matches,
            total: inputs.length
        });
    };

    return (
        <div className="fade-in">
            <div className="card" style={{ backgroundColor: '#fff' }}>
                <p className="text-sm text-muted mb-4">
                    購入予定の商品の成分表を貼り付けてください。<br />
                    過去に「合わない」と記録した商品の成分と比較します。
                </p>
                <textarea
                    className="textarea"
                    placeholder="成分表をここにペースト..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
                <button
                    className="btn btn-primary"
                    style={{ marginTop: '16px' }}
                    onClick={handleAnalyze}
                >
                    解析する
                </button>
            </div>

            {result && (
                <div className="fade-in">
                    {result.matches.length > 0 ? (
                        <div className="card" style={{ borderLeft: '4px solid var(--color-warning)' }}>
                            <div className="card-title" style={{ color: 'var(--color-warning)' }}>注意が必要です</div>
                            <p className="text-sm" style={{ margin: '8px 0' }}>
                                以下の成分は、過去に合わなかった商品に含まれています：
                            </p>
                            <div>
                                {result.matches.map((m, i) => (
                                    <span key={i} className="tag warning">{m}</span>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="card" style={{ borderLeft: '4px solid var(--color-success)' }}>
                            <div className="card-title" style={{ color: 'var(--color-success)' }}>問題なさそうです</div>
                            <p className="text-sm" style={{ margin: '8px 0' }}>
                                過去に合わなかった成分は見つかりませんでした。
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

// --- Main App ---

const App = () => {
    const [view, setView] = useState('list');
    const [history, setHistory] = useState(() => {
        const saved = localStorage.getItem('cosmemo_history');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('cosmemo_history', JSON.stringify(history));
    }, [history]);

    const handleSave = (record) => {
        setHistory(prev => [...prev, record]);
    };

    return (
        <>
            <Header />
            <Nav currentView={view} setView={setView} />
            <main className="main">
                {view === 'list' && <MyList history={history} />}
                {view === 'record' && <RecordForm onSave={handleSave} setView={setView} />}
                {view === 'analyze' && <IngredientAnalyzer history={history} />}
            </main>
        </>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
