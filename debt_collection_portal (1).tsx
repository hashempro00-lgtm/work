import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldCheck, 
  User, 
  Lock, 
  LogOut, 
  Plus, 
  CreditCard, 
  DollarSign, 
  Calendar, 
  FileText, 
  Search, 
  Filter, 
  Download, 
  Edit3, 
  Trash2, 
  Users, 
  UserPlus, 
  CheckCircle, 
  XCircle, 
  ChevronDown, 
  ChevronUp, 
  Copy, 
  Check, 
  AlertCircle,
  TrendingUp,
  Briefcase,
  Eye,
  EyeOff,
  RefreshCw
} from 'lucide-react';

// Initial pre-configured accounts
const INITIAL_USERS = [
  {
    id: 'usr_admin',
    username: 'admin',
    password: 'admin123',
    name: 'Chief Manager (Admin)',
    role: 'admin',
    status: 'active',
    createdAt: '2026-01-01'
  },
  {
    id: 'usr_sarah',
    username: 'sarah',
    password: 'password123',
    name: 'Sarah Connor',
    role: 'coworker',
    status: 'active',
    createdAt: '2026-02-15'
  },
  {
    id: 'usr_alex',
    username: 'alex',
    password: 'password123',
    name: 'Alex Murphy',
    role: 'coworker',
    status: 'active',
    createdAt: '2026-03-10'
  }
];

// Initial realistic debt collection sample data
const INITIAL_ENTRIES = [
  {
    id: 'ent_101',
    userId: 'usr_sarah',
    userName: 'Sarah Connor',
    date: '2026-07-29',
    totalAmount: 4850.00,
    paymentType: 'Machines',
    notes: 'Morning batch from Terminal #4 and #7',
    cards: [
      '4532 8912 3456 7890',
      '5412 7511 9901 2345',
      '4000 1234 5678 9010',
      '3782 8224 6310 0050',
      '4556 1122 3344 5566'
    ],
    createdAt: new Date('2026-07-29T10:30:00').toISOString()
  },
  {
    id: 'ent_102',
    userId: 'usr_sarah',
    userName: 'Sarah Connor',
    date: '2026-07-29',
    totalAmount: 1200.00,
    paymentType: 'Cash',
    notes: 'Direct client office collection',
    cards: [
      '4111 2222 3333 4444',
      '5200 8888 9999 0000'
    ],
    createdAt: new Date('2026-07-29T14:15:00').toISOString()
  },
  {
    id: 'ent_103',
    userId: 'usr_alex',
    userName: 'Alex Murphy',
    date: '2026-07-29',
    totalAmount: 6400.00,
    paymentType: 'Machines',
    notes: 'Commercial accounts settlement',
    cards: [
      '4916 1234 5678 9000',
      '4916 9876 5432 1000',
      '5520 1111 2222 3333',
      '3400 5555 6666 7777',
      '4026 8888 7777 6666',
      '4532 0000 1111 2222'
    ],
    createdAt: new Date('2026-07-29T16:00:00').toISOString()
  },
  {
    id: 'ent_104',
    userId: 'usr_alex',
    userName: 'Alex Murphy',
    date: '2026-07-28',
    totalAmount: 3100.00,
    paymentType: 'Cash',
    notes: 'Field visits cash collection',
    cards: [
      '4000 9999 8888 7777',
      '5105 1234 4321 0000',
      '4532 7777 6666 5555'
    ],
    createdAt: new Date('2026-07-28T11:20:00').toISOString()
  }
];

export default function App() {
  // Users persistent state
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('debt_app_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  // Collection Entries persistent state
  const [entries, setEntries] = useState(() => {
    const saved = localStorage.getItem('debt_app_entries');
    return saved ? JSON.parse(saved) : INITIAL_ENTRIES;
  });

  // Auth State
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('debt_app_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Login form state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');

  // Self-Registration / Sign Up state
  const [isSignUp, setIsSignUp] = useState(false);
  const [signUpRole, setSignUpRole] = useState('coworker'); // 'coworker' or 'admin'
  const [signUpName, setSignUpName] = useState('');
  const [signUpUsername, setSignUpUsername] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [signUpConfirmPassword, setSignUpConfirmPassword] = useState('');
  const [adminSecretKey, setAdminSecretKey] = useState('');

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState('entries'); // 'entries', 'new_entry', 'users', 'card_search'

  // Filter States
  const [filterCoworker, setFilterCoworker] = useState('all');
  const [filterPayment, setFilterPayment] = useState('all');
  const [filterDateRange, setFilterDateRange] = useState('all'); // 'all', 'today', 'this_week', 'custom'
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Toast / Feedback State
  const [toast, setToast] = useState(null);

  // Modal Dialog States
  const [isEntryModalOpen, setIsEntryModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  // User Management Modal State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [newUserData, setNewUserData] = useState({ username: '', name: '', password: '', role: 'coworker' });

  // Entry Form Data
  const getTodayStr = () => new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    date: getTodayStr(),
    totalAmount: '',
    paymentType: 'Cash',
    notes: '',
    cardsRaw: ''
  });

  // Expanded card lists state for UI
  const [expandedEntries, setExpandedEntries] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    localStorage.setItem('debt_app_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('debt_app_entries', JSON.stringify(entries));
  }, [entries]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('debt_app_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('debt_app_current_user');
    }
  }, [currentUser]);

  // Toast notification trigger helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setAuthError('');

    const usernameTrim = loginUsername.trim().toLowerCase();
    const user = users.find(u => u.username.toLowerCase() === usernameTrim);

    if (!user) {
      setAuthError('User not found. Please check username.');
      return;
    }

    if (user.status === 'disabled') {
      setAuthError('Account is disabled. Contact Admin manager.');
      return;
    }

    if (user.password !== loginPassword) {
      setAuthError('Incorrect password. Please try again.');
      return;
    }

    setCurrentUser(user);
    setLoginUsername('');
    setLoginPassword('');
    setActiveTab('entries');
    showToast(`Welcome back, ${user.name}!`);
  };

  const handleSignUp = (e) => {
    e.preventDefault();
    setAuthError('');

    const trimmedName = signUpName.trim();
    const trimmedUsername = signUpUsername.trim().toLowerCase();

    if (!trimmedName || !trimmedUsername || !signUpPassword) {
      setAuthError('Please fill out all required fields.');
      return;
    }

    if (signUpPassword.length < 4) {
      setAuthError('Password must be at least 4 characters long.');
      return;
    }

    if (signUpPassword !== signUpConfirmPassword) {
      setAuthError('Passwords do not match. Please check and try again.');
      return;
    }

    // Require Admin Master Key verification when creating an Admin account
    if (signUpRole === 'admin' && adminSecretKey.trim() !== 'admin123') {
      setAuthError('Invalid Admin Passcode key. (Default Master Key: admin123)');
      return;
    }

    const existing = users.find(u => u.username.toLowerCase() === trimmedUsername);
    if (existing) {
      setAuthError('Username is already taken. Please choose another username.');
      return;
    }

    const newUser = {
      id: 'usr_' + Date.now(),
      username: trimmedUsername,
      password: signUpPassword,
      name: trimmedName,
      role: signUpRole,
      status: 'active',
      createdAt: getTodayStr()
    };

    setUsers(prevUsers => [...prevUsers, newUser]);
    setCurrentUser(newUser);
    setSignUpName('');
    setSignUpUsername('');
    setSignUpPassword('');
    setSignUpConfirmPassword('');
    setAdminSecretKey('');
    setIsSignUp(false);
    setActiveTab('entries');
    showToast(`${signUpRole === 'admin' ? 'Admin' : 'Coworker'} account saved! Welcome, ${newUser.name}!`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    showToast('Logged out successfully.', 'info');
  };

  const quickLogin = (username, password) => {
    setLoginUsername(username);
    setLoginPassword(password);
    // Submit auto
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());
    if (user && user.password === password) {
      setCurrentUser(user);
      setActiveTab('entries');
      showToast(`Logged in as ${user.name}`);
    }
  };

  const handleOpenNewEntry = () => {
    setEditingEntry(null);
    setFormData({
      date: getTodayStr(),
      totalAmount: '',
      paymentType: 'Cash',
      notes: '',
      cardsRaw: ''
    });
    setIsEntryModalOpen(true);
  };

  const handleOpenEditEntry = (entry) => {
    setEditingEntry(entry);
    setFormData({
      date: entry.date,
      totalAmount: entry.totalAmount.toString(),
      paymentType: entry.paymentType,
      notes: entry.notes || '',
      cardsRaw: entry.cards.join('\n')
    });
    setIsEntryModalOpen(true);
  };

  const handleSaveEntry = (e) => {
    e.preventDefault();

    const parsedAmount = parseFloat(formData.totalAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      showToast('Please enter a valid total collection amount greater than 0.', 'error');
      return;
    }

    // Process cards raw textarea into cleaned array
    const cardLines = formData.cardsRaw
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    if (cardLines.length === 0) {
      showToast('Please paste or enter at least one card number.', 'error');
      return;
    }

    if (editingEntry) {
      // Edit existing entry
      const updatedEntries = entries.map(ent => {
        if (ent.id === editingEntry.id) {
          return {
            ...ent,
            date: formData.date,
            totalAmount: parsedAmount,
            paymentType: formData.paymentType,
            notes: formData.notes.trim(),
            cards: cardLines
          };
        }
        return ent;
      });
      setEntries(updatedEntries);
      showToast('Entry updated successfully!');
    } else {
      // Create new entry
      const newEntry = {
        id: 'ent_' + Date.now(),
        userId: currentUser.id,
        userName: currentUser.name,
        date: formData.date,
        totalAmount: parsedAmount,
        paymentType: formData.paymentType,
        notes: formData.notes.trim(),
        cards: cardLines,
        createdAt: new Date().toISOString()
      };
      setEntries([newEntry, ...entries]);
      showToast('Daily collection batch saved successfully!');
    }

    setIsEntryModalOpen(false);
  };

  const handleDeleteEntry = (entryId) => {
    setEntries(entries.filter(e => e.id !== entryId));
    setDeleteConfirmId(null);
    showToast('Collection entry deleted.', 'info');
  };

  const handleSaveUser = (e) => {
    e.preventDefault();

    if (editingUser) {
      // Update existing user password or status
      setUsers(users.map(u => u.id === editingUser.id ? {
        ...u,
        name: newUserData.name.trim() || u.name,
        password: newUserData.password ? newUserData.password : u.password,
        role: newUserData.role
      } : u));
      showToast('User account updated!');
    } else {
      // Create new user
      if (!newUserData.username.trim() || !newUserData.password || !newUserData.name.trim()) {
        showToast('Please fill out all user credentials.', 'error');
        return;
      }

      const existing = users.find(u => u.username.toLowerCase() === newUserData.username.trim().toLowerCase());
      if (existing) {
        showToast('Username already exists. Pick another username.', 'error');
        return;
      }

      const newUser = {
        id: 'usr_' + Date.now(),
        username: newUserData.username.trim().toLowerCase(),
        password: newUserData.password,
        name: newUserData.name.trim(),
        role: newUserData.role || 'coworker',
        status: 'active',
        createdAt: getTodayStr()
      };

      setUsers([...users, newUser]);
      showToast(`Created account for ${newUser.name}`);
    }

    setIsUserModalOpen(false);
    setEditingUser(null);
    setNewUserData({ username: '', name: '', password: '', role: 'coworker' });
  };

  const toggleUserStatus = (userId) => {
    if (userId === currentUser.id) {
      showToast('You cannot disable your own active admin account.', 'error');
      return;
    }
    setUsers(users.map(u => {
      if (u.id === userId) {
        const nextStatus = u.status === 'active' ? 'disabled' : 'active';
        showToast(`Account for ${u.name} is now ${nextStatus}`);
        return { ...u, status: nextStatus };
      }
      return u;
    }));
  };

  // Step 1: Filter entries by role privacy (Coworker sees ONLY their own, Admin sees all)
  const roleFilteredEntries = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') {
      return entries;
    }
    return entries.filter(e => e.userId === currentUser.id);
  }, [entries, currentUser]);

  // Step 2: Apply UI dashboard filters (Date, Coworker, Payment type, Search string)
  const finalFilteredEntries = useMemo(() => {
    return roleFilteredEntries.filter(entry => {
      // Coworker filter (Admin dashboard)
      if (filterCoworker !== 'all' && entry.userId !== filterCoworker) {
        return false;
      }

      // Payment type filter
      if (filterPayment !== 'all' && entry.paymentType !== filterPayment) {
        return false;
      }

      // Date range filter
      if (filterDateRange === 'today') {
        if (entry.date !== getTodayStr()) return false;
      } else if (filterDateRange === 'custom') {
        if (startDate && entry.date < startDate) return false;
        if (endDate && entry.date > endDate) return false;
      }

      // Search query (matches card numbers, notes, user name)
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesName = entry.userName.toLowerCase().includes(q);
        const matchesNotes = (entry.notes || '').toLowerCase().includes(q);
        const matchesCards = entry.cards.some(c => c.toLowerCase().includes(q));
        const matchesDate = entry.date.includes(q);
        const matchesAmount = entry.totalAmount.toString().includes(q);

        if (!matchesName && !matchesNotes && !matchesCards && !matchesDate && !matchesAmount) {
          return false;
        }
      }

      return true;
    });
  }, [roleFilteredEntries, filterCoworker, filterPayment, filterDateRange, startDate, endDate, searchQuery]);

  // Dashboard Stats calculations
  const stats = useMemo(() => {
    let grandTotal = 0;
    let cashTotal = 0;
    let machineTotal = 0;
    let totalCardsCount = 0;

    finalFilteredEntries.forEach(ent => {
      grandTotal += ent.totalAmount;
      if (ent.paymentType === 'Cash') {
        cashTotal += ent.totalAmount;
      } else if (ent.paymentType === 'Machines') {
        machineTotal += ent.totalAmount;
      }
      totalCardsCount += ent.cards.length;
    });

    return {
      grandTotal,
      cashTotal,
      machineTotal,
      totalCardsCount,
      entryCount: finalFilteredEntries.length
    };
  }, [finalFilteredEntries]);

  const exportToCSV = (mode = 'summary') => {
    if (finalFilteredEntries.length === 0) {
      showToast('No entries available to export based on current filters.', 'error');
      return;
    }

    let csvContent = "";

    if (mode === 'summary') {
      // Summary CSV: One line per daily collection batch
      const headers = ["Entry ID", "Date", "Coworker Name", "Payment Type", "Total Amount", "Card Count", "Card List (Pipe Separated)", "Notes"];
      const rows = finalFilteredEntries.map(e => [
        `"${e.id}"`,
        `"${e.date}"`,
        `"${e.userName.replace(/"/g, '""')}"`,
        `"${e.paymentType}"`,
        e.totalAmount.toFixed(2),
        e.cards.length,
        `"${e.cards.join(' | ').replace(/"/g, '""')}"`,
        `"${(e.notes || '').replace(/"/g, '""')}"`
      ]);
      csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    } else {
      // Detailed Card-by-Card CSV: Every card gets its own row as exact TEXT so numbers don't truncate
      const headers = ["Card Number (TEXT)", "Collection Date", "Coworker Name", "Payment Type", "Batch Total Amount", "Entry ID", "Notes"];
      const rows = [];
      finalFilteredEntries.forEach(e => {
        e.cards.forEach(cardStr => {
          rows.push([
            `="'${cardStr.replace(/"/g, '""')}'"`, // Excel text formatting formula keep leading zeroes and exact digits
            `"${e.date}"`,
            `"${e.userName.replace(/"/g, '""')}"`,
            `"${e.paymentType}"`,
            e.totalAmount.toFixed(2),
            `"${e.id}"`,
            `"${(e.notes || '').replace(/"/g, '""')}"`
          ]);
        });
      });
      csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    }

    // Trigger download with UTF-8 BOM
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Debt_Collections_${mode}_${getTodayStr()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Exported ${mode === 'summary' ? 'summary entries' : 'detailed card list'} to CSV!`);
  };

  const copyCardsToClipboard = (cardsArray, entryId) => {
    navigator.clipboard.writeText(cardsArray.join('\n'));
    setCopiedId(entryId);
    showToast('Card list copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleExpand = (id) => {
    setExpandedEntries(prev => ({ ...prev, [id]: !prev[id] }));
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-center items-center p-4 font-sans">
        <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
          {/* Header Branding */}
          <div className="bg-gradient-to-r from-blue-900 to-slate-900 p-8 text-center border-b border-slate-700">
            <div className="inline-flex items-center justify-center p-3 bg-blue-600/20 text-blue-400 rounded-2xl ring-1 ring-blue-500/30 mb-3">
              <ShieldCheck className="w-10 h-10" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Debt Collection Portal</h1>
            <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">Secure Enterprise System</p>
          </div>

          {/* Tab Switcher: Sign In vs Create Account */}
          <div className="flex border-b border-slate-700 bg-slate-900/50">
            <button
              onClick={() => { setIsSignUp(false); setAuthError(''); }}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition border-b-2 ${
                !isSignUp 
                  ? 'border-blue-500 text-blue-400 bg-slate-800' 
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setIsSignUp(true); setAuthError(''); }}
              className={`flex-1 py-3 text-xs font-bold uppercase tracking-wider transition border-b-2 ${
                isSignUp 
                  ? 'border-blue-500 text-blue-400 bg-slate-800' 
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              New User? Register
            </button>
          </div>

          {/* Login / Registration Forms */}
          <div className="p-6 sm:p-8">
            {authError && (
              <div className="mb-6 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-sm flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-400" />
                <span>{authError}</span>
              </div>
            )}

            {!isSignUp ? (
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Username</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      placeholder="Enter your username"
                      className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-3 pl-11 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-3 pl-11 pr-11 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3.5 px-4 rounded-xl shadow-lg shadow-blue-600/30 transition transform active:scale-[0.99] text-base flex justify-center items-center gap-2"
                >
                  Sign In to Account
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignUp} className="space-y-4">
                {/* Step 1: Ask if user is Admin or Coworker */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Select Your Role: Are you an Admin or Coworker?
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900 border border-slate-700 rounded-xl">
                    <button
                      type="button"
                      onClick={() => { setSignUpRole('coworker'); setAuthError(''); }}
                      className={`py-2.5 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 ${
                        signUpRole === 'coworker'
                          ? 'bg-emerald-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      <span>Coworker</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSignUpRole('admin'); setAuthError(''); }}
                      className={`py-2.5 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-2 ${
                        signUpRole === 'admin'
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin Manager</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    placeholder="e.g. John Smith"
                    className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-2.5 px-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Desired Username</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={signUpUsername}
                      onChange={(e) => setSignUpUsername(e.target.value)}
                      placeholder="e.g. johnsmith"
                      className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-2.5 pl-10 pr-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    {signUpRole === 'admin' ? 'Create Admin Password' : 'Create Coworker Password'}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-2.5 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={signUpConfirmPassword}
                      onChange={(e) => setSignUpConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full bg-slate-900/80 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                  </div>
                </div>

                {/* If Admin is selected, prompt for Admin Verification Passcode */}
                {signUpRole === 'admin' && (
                  <div className="bg-blue-950/40 border border-blue-800/60 p-3 rounded-xl space-y-1.5">
                    <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider">
                      Master Key Verification
                    </label>
                    <input
                      type="password"
                      required
                      value={adminSecretKey}
                      onChange={(e) => setAdminSecretKey(e.target.value)}
                      placeholder="Enter admin passcode (Default: admin123)"
                      className="w-full bg-slate-900 border border-blue-700/80 rounded-lg py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-[10px] text-blue-400 font-medium">
                      Note: Verification required to create Admin accounts. (Master key: <code className="bg-slate-900 px-1 py-0.5 rounded border border-blue-800">admin123</code>)
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  className={`w-full text-white font-semibold py-3 px-4 rounded-xl shadow-lg transition transform active:scale-[0.99] text-sm flex justify-center items-center gap-2 mt-2 ${
                    signUpRole === 'admin' 
                      ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-600/30' 
                      : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                  }`}
                >
                  {signUpRole === 'admin' ? (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Create Admin Account</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Save & Create Coworker Account</span>
                    </>
                  )}
                </button>
              </form>
            )}

            {/* Quick Demo Access Helpers */}
            <div className="mt-8 pt-6 border-t border-slate-700/60">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 text-center">Quick Demo Accounts</p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => quickLogin('admin', 'admin123')}
                  className="bg-slate-700/60 hover:bg-slate-700 border border-slate-600/60 p-2.5 rounded-lg text-left text-xs transition group"
                >
                  <span className="block font-bold text-blue-400 group-hover:text-blue-300">Admin</span>
                  <span className="text-slate-400 text-[10px]">admin / admin123</span>
                </button>
                <button
                  onClick={() => quickLogin('sarah', 'password123')}
                  className="bg-slate-700/60 hover:bg-slate-700 border border-slate-600/60 p-2.5 rounded-lg text-left text-xs transition group"
                >
                  <span className="block font-bold text-emerald-400 group-hover:text-emerald-300">Sarah</span>
                  <span className="text-slate-400 text-[10px]">Coworker</span>
                </button>
                <button
                  onClick={() => quickLogin('alex', 'password123')}
                  className="bg-slate-700/60 hover:bg-slate-700 border border-slate-600/60 p-2.5 rounded-lg text-left text-xs transition group"
                >
                  <span className="block font-bold text-emerald-400 group-hover:text-emerald-300">Alex</span>
                  <span className="text-slate-400 text-[10px]">Coworker</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-12">
      {/* Toast Notification Banner */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl text-sm font-medium border transition-all duration-300 ${
          toast.type === 'error' ? 'bg-rose-950 border-rose-600 text-rose-200' :
          toast.type === 'info' ? 'bg-blue-950 border-blue-600 text-blue-200' :
          'bg-emerald-950 border-emerald-600 text-emerald-200'
        }`}>
          {toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Navigation Bar */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Left Brand */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-xl text-white shadow-md shadow-blue-600/30">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white leading-tight">Debt Collection Portal</h1>
                <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                  {currentUser.role === 'admin' ? 'Manager Master Dashboard' : 'Coworker Collection Desk'}
                </p>
              </div>
            </div>

            {/* Desktop Navigation Tabs */}
            <nav className="hidden md:flex items-center space-x-1">
              <button
                onClick={() => setActiveTab('entries')}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
                  activeTab === 'entries' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Collection Logs</span>
              </button>

              {currentUser.role === 'admin' && (
                <button
                  onClick={() => setActiveTab('users')}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 ${
                    activeTab === 'users' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>Team Management</span>
                </button>
              )}
            </nav>

            {/* User Profile & Logout */}
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-semibold text-slate-200">{currentUser.name}</div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                  {currentUser.role === 'admin' ? (
                    <span className="text-blue-400 bg-blue-950/60 px-1.5 py-0.5 rounded border border-blue-800/60">Admin</span>
                  ) : (
                    <span className="text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/60">Coworker</span>
                  )}
                </div>
              </div>

              <button
                onClick={handleLogout}
                title="Logout"
                className="p-2.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Subnav */}
        <div className="md:hidden flex border-t border-slate-800 bg-slate-900/90 px-2 py-1.5 gap-1 overflow-x-auto">
          <button
            onClick={() => setActiveTab('entries')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap text-center ${
              activeTab === 'entries' ? 'bg-blue-600 text-white' : 'text-slate-400'
            }`}
          >
            Collection Logs
          </button>
          {currentUser.role === 'admin' && (
            <button
              onClick={() => setActiveTab('users')}
              className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap text-center ${
                activeTab === 'users' ? 'bg-blue-600 text-white' : 'text-slate-400'
              }`}
            >
              Team ({users.length})
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">

        {/* Action Header & Primary Quick Controls */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {activeTab === 'entries' && (currentUser.role === 'admin' ? 'Team Collection Overview' : 'My Daily Collections')}
              {activeTab === 'users' && 'Manage Team Accounts'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {currentUser.role === 'admin' 
                ? 'Full visibility across all coworker collection entries, daily card batches, and machine payments.'
                : 'Log total daily collection amounts and paste bulk card numbers in one entry.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {activeTab === 'entries' && (
              <>
                <button
                  onClick={handleOpenNewEntry}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 transition text-sm flex items-center gap-2 active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ New Daily Entry</span>
                </button>

                <div className="relative group">
                  <button
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium px-3.5 py-2.5 rounded-xl text-sm flex items-center gap-2 transition"
                  >
                    <Download className="w-4 h-4 text-slate-400" />
                    <span>Export CSV</span>
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  </button>

                  <div className="absolute right-0 mt-1 w-56 bg-slate-800 border border-slate-700 rounded-xl shadow-xl hidden group-hover:block z-30 py-1">
                    <button
                      onClick={() => exportToCSV('summary')}
                      className="w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:bg-slate-700/80 flex flex-col"
                    >
                      <span className="font-semibold text-white">Export Batch Summaries</span>
                      <span className="text-[10px] text-slate-400">One row per daily submission</span>
                    </button>
                    <button
                      onClick={() => exportToCSV('cards')}
                      className="w-full text-left px-4 py-2.5 text-xs text-slate-200 hover:bg-slate-700/80 flex flex-col border-t border-slate-700/50"
                    >
                      <span className="font-semibold text-white">Export Card List (TEXT)</span>
                      <span className="text-[10px] text-slate-400">Each card as full text row for Excel</span>
                    </button>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'users' && currentUser.role === 'admin' && (
              <button
                onClick={() => {
                  setEditingUser(null);
                  setNewUserData({ username: '', name: '', password: '', role: 'coworker' });
                  setIsUserModalOpen(true);
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-600/30 transition text-sm flex items-center gap-2 active:scale-95"
              >
                <UserPlus className="w-4 h-4" />
                <span>Create Coworker Account</span>
              </button>
            )}
          </div>
        </div>

        {}
        {activeTab === 'entries' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm relative overflow-hidden">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Collection</p>
                  <h3 className="text-2xl font-black text-white mt-1">
                    ${stats.grandTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </h3>
                </div>
                <div className="p-3 bg-blue-600/10 text-blue-400 rounded-xl border border-blue-500/20">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3 font-medium">
                From {stats.entryCount} batch entries
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm relative overflow-hidden">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Cash Total</p>
                  <h3 className="text-2xl font-black text-emerald-400 mt-1">
                    ${stats.cashTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </h3>
                </div>
                <div className="p-3 bg-emerald-600/10 text-emerald-400 rounded-xl border border-emerald-500/20">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3 font-medium">Direct cash receipts</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm relative overflow-hidden">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Machines / POS</p>
                  <h3 className="text-2xl font-black text-cyan-400 mt-1">
                    ${stats.machineTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </h3>
                </div>
                <div className="p-3 bg-cyan-600/10 text-cyan-400 rounded-xl border border-cyan-500/20">
                  <CreditCard className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3 font-medium">Machine terminal payments</p>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm relative overflow-hidden">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Cards Saved</p>
                  <h3 className="text-2xl font-black text-slate-200 mt-1">
                    {stats.totalCardsCount.toLocaleString()}
                  </h3>
                </div>
                <div className="p-3 bg-purple-600/10 text-purple-400 rounded-xl border border-purple-500/20">
                  <Briefcase className="w-5 h-5" />
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3 font-medium">Card numbers logged under totals</p>
            </div>
          </div>
        )}

        {}
        {activeTab === 'entries' && (
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl mb-6 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
              
              {/* Search Box */}
              <div className="lg:col-span-4 relative">
                <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search card #, note, or coworker..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-3 text-slate-400 hover:text-white text-xs"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Admin Coworker Selector */}
              {currentUser.role === 'admin' ? (
                <div className="lg:col-span-3">
                  <select
                    value={filterCoworker}
                    onChange={(e) => setFilterCoworker(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700/80 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Coworkers ({users.filter(u => u.role === 'coworker').length})</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="lg:col-span-3 text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800 font-medium">
                  Showing entries for: <span className="text-white font-semibold">{currentUser.name}</span>
                </div>
              )}

              {/* Payment Type Filter */}
              <div className="lg:col-span-2">
                <select
                  value={filterPayment}
                  onChange={(e) => setFilterPayment(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Payment Types</option>
                  <option value="Cash">Cash Only</option>
                  <option value="Machines">Machines Only</option>
                </select>
              </div>

              {/* Date Filter */}
              <div className="lg:col-span-3 flex items-center gap-2">
                <select
                  value={filterDateRange}
                  onChange={(e) => setFilterDateRange(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Dates</option>
                  <option value="today">Today Only</option>
                  <option value="custom">Custom Date Range</option>
                </select>
              </div>

            </div>

            {/* Custom Date Pickers */}
            {filterDateRange === 'custom' && (
              <div className="mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center gap-3 text-xs">
                <span className="text-slate-400">From:</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg py-1.5 px-3 text-white"
                />
                <span className="text-slate-400">To:</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg py-1.5 px-3 text-white"
                />
                <button
                  onClick={() => { setStartDate(''); setEndDate(''); }}
                  className="text-slate-400 hover:text-white underline ml-auto text-xs"
                >
                  Clear dates
                </button>
              </div>
            )}
          </div>
        )}

        {}
        {activeTab === 'entries' && (
          <div className="space-y-4">
            {finalFilteredEntries.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
                <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-300">No collection entries found</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  No records match your current filters or date range. Click "+ New Daily Entry" to create a collection batch.
                </p>
              </div>
            ) : (
              finalFilteredEntries.map((entry) => {
                const isExpanded = !!expandedEntries[entry.id];
                const canEditOrDelete = currentUser.role === 'admin' || entry.userId === currentUser.id;

                return (
                  <div 
                    key={entry.id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md transition hover:border-slate-700"
                  >
                    {/* Entry Card Main Info Header */}
                    <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      
                      {/* Left Block: Date, Payment Tag, Coworker */}
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700">
                            <Calendar className="w-3.5 h-3.5 text-blue-400" />
                            {entry.date}
                          </span>

                          <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-md border ${
                            entry.paymentType === 'Cash' 
                              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/50' 
                              : 'bg-cyan-950/80 text-cyan-300 border-cyan-700/50'
                          }`}>
                            {entry.paymentType === 'Cash' ? <DollarSign className="w-3.5 h-3.5" /> : <CreditCard className="w-3.5 h-3.5" />}
                            {entry.paymentType}
                          </span>

                          {currentUser.role === 'admin' && (
                            <span className="text-xs text-slate-400 bg-slate-950 px-2.5 py-1 rounded-md border border-slate-800 font-medium">
                              By: <strong className="text-slate-200">{entry.userName}</strong>
                            </span>
                          )}
                        </div>

                        {/* Optional Entry Notes */}
                        {entry.notes && (
                          <p className="text-xs text-slate-400 italic pt-1">
                            "{entry.notes}"
                          </p>
                        )}
                      </div>

                      {/* Right Block: Amount & Card Counter */}
                      <div className="flex items-center justify-between sm:justify-end gap-5 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-800">
                        <div className="text-left sm:text-right">
                          <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total Amount</div>
                          <div className="text-2xl font-black text-white">
                            ${entry.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => toggleExpand(entry.id)}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-700 flex items-center gap-1.5 transition"
                          >
                            <span>{entry.cards.length} Cards</span>
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
                          </button>

                          {canEditOrDelete && (
                            <div className="flex items-center gap-1 pl-2 border-l border-slate-800">
                              <button
                                onClick={() => handleOpenEditEntry(entry)}
                                title="Edit Entry"
                                className="p-2 text-slate-400 hover:text-blue-400 hover:bg-slate-800 rounded-lg transition"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(entry.id)}
                                title="Delete Entry"
                                className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                    </div>

                    {/* Expandable Card Numbers Section */}
                    {isExpanded && (
                      <div className="bg-slate-950/90 border-t border-slate-800 p-5">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-blue-400" />
                            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                              Card Numbers under this single ${entry.totalAmount.toFixed(2)} entry
                            </h4>
                          </div>

                          <button
                            onClick={() => copyCardsToClipboard(entry.cards, entry.id)}
                            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-semibold"
                          >
                            {copiedId === entry.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy All ({entry.cards.length})</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* List of cards */}
                        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 max-h-56 overflow-y-auto space-y-1 font-mono text-xs">
                          {entry.cards.map((card, idx) => (
                            <div 
                              key={idx}
                              className="flex items-center justify-between py-1 px-2 hover:bg-slate-800/60 rounded transition text-slate-200"
                            >
                              <span className="tracking-widest font-semibold text-slate-100">{card}</span>
                              <span className="text-[10px] text-slate-500 font-sans"># {idx + 1}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  </div>
                );
              })
            )}
          </div>
        )}

        {}
        {activeTab === 'users' && currentUser.role === 'admin' && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
            <div className="p-5 border-b border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-white">Team Coworkers & Permissions</h3>
                <p className="text-xs text-slate-400">Manage user credentials and access states</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-950 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3.5 px-6">Name / User</th>
                    <th className="py-3.5 px-6">Role</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6">Total Submissions</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 font-medium">
                  {users.map((u) => {
                    const userSubmissionsCount = entries.filter(e => e.userId === u.id).length;

                    return (
                      <tr key={u.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-4 px-6">
                          <div className="font-bold text-white text-sm">{u.name}</div>
                          <div className="text-slate-400 font-mono text-[11px]">@{u.username}</div>
                        </td>
                        <td className="py-4 px-6">
                          {u.role === 'admin' ? (
                            <span className="bg-blue-950 text-blue-300 border border-blue-800 px-2 py-0.5 rounded font-bold uppercase text-[10px]">
                              Admin Manager
                            </span>
                          ) : (
                            <span className="bg-slate-800 text-slate-300 border border-slate-700 px-2 py-0.5 rounded font-bold uppercase text-[10px]">
                              Coworker
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          {u.status === 'active' ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold">
                              <CheckCircle className="w-3 h-3" /> Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-400 bg-rose-950/60 border border-rose-800 px-2 py-0.5 rounded text-[10px] font-bold">
                              <XCircle className="w-3 h-3" /> Disabled
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6 font-bold text-slate-200">
                          {userSubmissionsCount} entries
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setEditingUser(u);
                                setNewUserData({ username: u.username, name: u.name, password: '', role: u.role });
                                setIsUserModalOpen(true);
                              }}
                              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition"
                            >
                              Edit / Reset Pass
                            </button>

                            {u.id !== currentUser.id && (
                              <button
                                onClick={() => toggleUserStatus(u.id)}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                                  u.status === 'active'
                                    ? 'bg-rose-950/60 text-rose-300 hover:bg-rose-900 border border-rose-800'
                                    : 'bg-emerald-950/60 text-emerald-300 hover:bg-emerald-900 border border-emerald-800'
                                }`}
                              >
                                {u.status === 'active' ? 'Disable Account' : 'Enable Account'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {}
      {isEntryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative my-8">
            <div className="flex justify-between items-center pb-4 mb-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">
                {editingEntry ? 'Edit Collection Entry' : 'New Daily Collection Batch'}
              </h3>
              <button
                onClick={() => setIsEntryModalOpen(false)}
                className="text-slate-400 hover:text-white text-xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveEntry} className="space-y-4">
              {/* Date & Payment Type row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Payment Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, paymentType: 'Cash' })}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                        formData.paymentType === 'Cash'
                          ? 'bg-emerald-600 border-emerald-500 text-white shadow'
                          : 'bg-slate-950 border-slate-700 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      Cash
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, paymentType: 'Machines' })}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                        formData.paymentType === 'Machines'
                          ? 'bg-cyan-600 border-cyan-500 text-white shadow'
                          : 'bg-slate-950 border-slate-700 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      Machines
                    </button>
                  </div>
                </div>
              </div>

              {/* Total Amount field */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Total Collected Amount (USD)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-slate-400 font-bold">$</span>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 1200.00"
                    value={formData.totalAmount}
                    onChange={(e) => setFormData({ ...formData, totalAmount: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2.5 pl-8 pr-4 text-white font-bold text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Note: This single total covers <strong>all cards pasted below</strong> under this entry.
                </p>
              </div>

              {/* Cards Bulk Multi-Line Textarea */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Paste Card Numbers (One Per Line)
                  </label>
                  <span className="text-[11px] font-bold text-blue-400 bg-blue-950 px-2 py-0.5 rounded border border-blue-800">
                    {formData.cardsRaw.split('\n').filter(l => l.trim().length > 0).length} Cards Detected
                  </span>
                </div>
                <textarea
                  rows={6}
                  placeholder={`Paste card numbers here, e.g:\n4532891234567890\n5412751199012345\n4000123456789010`}
                  value={formData.cardsRaw}
                  onChange={(e) => setFormData({ ...formData, cardsRaw: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-xs font-mono text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
                />
              </div>

              {/* Optional Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Notes / Remarks (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Morning machine terminal batch #2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Actions */}
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEntryModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition"
                >
                  {editingEntry ? 'Update Entry' : 'Save Collection Batch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {}
      {isUserModalOpen && currentUser.role === 'admin' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <div className="flex justify-between items-center pb-4 mb-4 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">
                {editingUser ? `Manage Account: ${editingUser.name}` : 'Create New Coworker'}
              </h3>
              <button
                onClick={() => setIsUserModalOpen(false)}
                className="text-slate-400 hover:text-white text-xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={newUserData.name}
                  onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  required
                  disabled={!!editingUser}
                  placeholder="e.g. john"
                  value={newUserData.username}
                  onChange={(e) => setNewUserData({ ...newUserData, username: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  {editingUser ? 'New Password (Leave blank to keep unchanged)' : 'Account Password'}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  placeholder={editingUser ? '••••••••' : 'Enter password'}
                  value={newUserData.password}
                  onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  System Role
                </label>
                <select
                  value={newUserData.role}
                  onChange={(e) => setNewUserData({ ...newUserData, role: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl py-2 px-3 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="coworker">Coworker (Private entries only)</option>
                  <option value="admin">Admin (Full access & team management)</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/30 transition"
                >
                  {editingUser ? 'Save Account Changes' : 'Create User Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-sm w-full p-6 shadow-2xl text-center">
            <div className="w-12 h-12 bg-rose-600/10 text-rose-400 rounded-full flex items-center justify-center mx-auto mb-3 border border-rose-500/20">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Delete Entry?</h3>
            <p className="text-xs text-slate-400 mt-1 mb-6">
              This action cannot be undone. The collection record and associated card numbers will be removed.
            </p>

            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteEntry(deleteConfirmId)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-600/30 transition"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}