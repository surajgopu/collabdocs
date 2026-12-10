import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import './style.css';

// ========================================
// API
// ========================================

async function api(path, method = 'GET', data) {
  const csrf = document.cookie
    .split('; ')
    .find(x => x.startsWith('csrftoken='))
    ?.split('=')[1];

  const headers = {
    'X-CSRFToken': csrf || '',
  };

  if (data && !(data instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch('/api/' + path, {
    method,
    headers,
    credentials: 'same-origin',
    body:
      data instanceof FormData
        ? data
        : data
          ? JSON.stringify(data)
          : undefined,
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      result?.error ||
      result?.detail ||
      `Request failed (${response.status})`
    );
  }

  return result;
}


// ========================================
// ICONS
// ========================================

function Icon({ name, size = 20 }) {
  const paths = {
    document: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h8" />
      </>
    ),

    plus: <path d="M12 5v14M5 12h14" />,

    upload: (
      <>
        <path d="M12 16V3m-5 5 5-5 5 5" />
        <path d="M4 16v4h16v-4" />
      </>
    ),

    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 5 5" />
      </>
    ),

    home: (
      <>
        <path d="m3 10 9-7 9 7v10H3Z" />
        <path d="M9 20v-7h6v7" />
      </>
    ),

    users: (
      <>
        <circle cx="9" cy="7" r="4" />
        <path d="M2 21v-3a7 7 0 0 1 14 0v3M17 3a4 4 0 0 1 0 8m2 3a6 6 0 0 1 3 5v2" />
      </>
    ),

    logout: (
      <>
        <path d="M10 3H4v18h6M9 12h12m-5-5 5 5-5 5" />
      </>
    ),

    arrow: <path d="m12 5-7 7 7 7M5 12h15" />,

    check: <path d="m5 12 4 4L19 6" />,

    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),

    eye: (
      <>
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),

    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),

    more: (
      <>
        <circle cx="5" cy="12" r="1.5" />
        <circle cx="12" cy="12" r="1.5" />
        <circle cx="19" cy="12" r="1.5" />
      </>
    ),

    trash: (
      <>
        <path d="M3 6h18" />
        <path d="M8 6V3h8v3" />
        <path d="M5 6l1 15h12l1-15" />
        <path d="M10 10v7M14 10v7" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}


// ========================================
// BRAND
// ========================================

function Brand() {
  return (
    <div className="brand">
      <div className="brand-icon">
        <Icon name="document" size={23} />
      </div>

      <span>
        Collab<span className="brand-accent">Docs</span>
      </span>
    </div>
  );
}


// ========================================
// AVATAR
// ========================================

function Avatar({ username }) {
  return (
    <div className="avatar">
      {username?.charAt(0).toUpperCase()}
    </div>
  );
}


// ========================================
// PROFILE MENU
// ========================================

function ProfileMenu({ username, location, busy, onLogout }) {
  const [open, setOpen] = useState(false);

  const wrapper = useRef(null);
  const trigger = useRef(null);

  const sidebar = location === 'sidebar';

  useEffect(() => {
    if (!open) return;

    function outside(event) {
      if (!wrapper.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    }

    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);

    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <div
      ref={wrapper}
      className={`profile-wrapper ${
        sidebar ? 'sidebar-account' : 'header-account'
      }`}
    >
      <button
        ref={trigger}
        type="button"
        className={`profile-trigger ${
          sidebar ? 'sidebar-profile' : ''
        }`}
        title="Account details"
        aria-label={`Account details for ${username}`}
        aria-expanded={open}
        aria-controls={`account-${location}`}
        onClick={() => setOpen(value => !value)}
      >
        <Avatar username={username} />

        {sidebar && (
          <div className="profile-name">
            <strong>{username}</strong>
            <small>Workspace member</small>
          </div>
        )}

        <span className="dropdown-arrow" aria-hidden="true">
          ⌄
        </span>
      </button>

      {open && (
        <div
          className="profile-dropdown"
          id={`account-${location}`}
        >
          <div className="dropdown-profile">
            <Avatar username={username} />

            <div>
              <strong>{username}</strong>
              <small>Workspace member</small>
            </div>
          </div>

          <div className="dropdown-divider" />

          <div className="account-detail">
            <Icon name="users" size={16} />
            Username: {username}
          </div>

          <div className="account-detail">
            <Icon name="lock" size={16} /> Personal account
          </div>

          <div className="dropdown-divider" />

          <button
            className="dropdown-logout"
            disabled={busy}
            onClick={onLogout}
          >
            <Icon name="logout" size={18} />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}


// ========================================
// LOGIN
// ========================================

function Login({ onLogin, error, busy }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [isSignup, setIsSignup] = useState(false);
  const [registerBusy, setRegisterBusy] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [hideLoginError, setHideLoginError] = useState(false);

  function switchMode() {
    setIsSignup(value => !value);
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setRegisterError('');
    setSuccessMessage('');
    setHideLoginError(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setRegisterError('');
    setSuccessMessage('');

    if (!isSignup) {
      setHideLoginError(false);
      onLogin(username.trim(), password);
      return;
    }

    if (password !== confirmPassword) {
      setRegisterError('Passwords do not match.');
      return;
    }

    setRegisterBusy(true);

    try {
      const result = await api('register/', 'POST', {
        username: username.trim(),
        password: password,
        confirm_password: confirmPassword,
      });

      setUsername(result.username);
      setIsSignup(false);
      setPassword('');
      setConfirmPassword('');
      setShowPassword(false);
      setHideLoginError(true);

      setSuccessMessage(
        'Account created successfully! Please sign in.'
      );
    } catch (e) {
      setRegisterError(e.message);
    } finally {
      setRegisterBusy(false);
    }
  }

  const formBusy = busy || registerBusy;

  const currentError = isSignup
    ? registerError
    : hideLoginError
      ? ''
      : error;

  return (
    <div className="login-layout">
      <section className="login-banner">
        <Brand />

        <div className="banner-content">
          <span className="eyebrow">
            YOUR COLLABORATIVE WORKSPACE
          </span>

          <h1>
            Great ideas deserve
            <br />
            a shared space.
          </h1>

          <p>
            Create, organize and collaborate on documents
            with your team, all in one simple workspace.
          </p>

          <div className="preview-card">
            <div className="preview-top">
              <span className="preview-dot" />
              <span className="preview-dot" />
              <span className="preview-dot" />
            </div>

            <div className="preview-body">
              <Icon name="document" size={32} />

              <h3>Team project notes</h3>

              <div className="preview-line long" />
              <div className="preview-line" />
              <div className="preview-line short" />

              <div className="preview-bottom">
                <Avatar username="Alice" />
                <Avatar username="Bob" />
                <span>Better together.</span>
              </div>
            </div>
          </div>
        </div>

        <small>
          CollabDocs · Create. Share. Collaborate.
        </small>
      </section>

      <section className="login-panel">
        <div className="login-form-container">
          <Brand />

          <span className="eyebrow login-eyebrow">
            {isSignup ? 'JOIN COLLABDOCS' : 'GET STARTED'}
          </span>

          <h2>
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h2>

          <p className="muted">
            {isSignup
              ? 'Start creating and collaborating on documents.'
              : 'Sign in to access your workspace.'}
          </p>

          <form
            className="login-form"
            onSubmit={handleSubmit}
          >
            <label htmlFor="username">Username</label>

            <input
              id="username"
              placeholder={
                isSignup
                  ? 'Choose a username'
                  : 'Enter your username'
              }
              autoComplete="username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              minLength={isSignup ? 3 : undefined}
              maxLength={150}
              disabled={formBusy}
              required
            />

            <label htmlFor="password">Password</label>

            <div className="password-field">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder={
                  isSignup
                    ? 'Create a strong password'
                    : 'Enter your password'
                }
                autoComplete={
                  isSignup
                    ? 'new-password'
                    : 'current-password'
                }
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={isSignup ? 8 : undefined}
                disabled={formBusy}
                required
              />

              <button
                type="button"
                className="password-toggle"
                aria-label={
                  showPassword
                    ? 'Hide password'
                    : 'Show password'
                }
                aria-pressed={showPassword}
                onClick={() => setShowPassword(!showPassword)}
              >
                <Icon name="eye" size={18} />

                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            {isSignup && (
              <>
                <small className="password-hint">
                  Use at least 8 characters and avoid common
                  or entirely numeric passwords.
                </small>

                <label htmlFor="confirm-password">
                  Confirm password
                </label>

                <input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={e =>
                    setConfirmPassword(e.target.value)
                  }
                  disabled={formBusy}
                  required
                />
              </>
            )}

            {currentError && (
              <div className="error-message" role="alert">
                {currentError}
              </div>
            )}

            {successMessage && (
              <div className="success-message" role="status">
                {successMessage}
              </div>
            )}

            <button
              type="submit"
              className="primary login-button"
              disabled={formBusy}
            >
              {isSignup
                ? registerBusy
                  ? 'Creating account...'
                  : 'Create account'
                : busy
                  ? 'Signing in...'
                  : 'Sign in to workspace'}
            </button>
          </form>

          <div className="auth-switch">
            <span>
              {isSignup
                ? 'Already have an account?'
                : "Don't have an account?"}
            </span>

            <button
              type="button"
              className="auth-switch-button"
              onClick={switchMode}
              disabled={formBusy}
            >
              {isSignup ? 'Sign in' : 'Sign up'}
            </button>
          </div>

          <div className="login-footer">
            <Icon name="lock" size={16} />

            <span>
              Your documents are private unless shared.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}


// ========================================
// DOCUMENT EDITOR
// ========================================

function Editor({ doc, onBack }) {
  const [title, setTitle] = useState(doc.title);
  const [revision, setRevision] = useState(doc.revision);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState('Saved');
  const [busy, setBusy] = useState(false);

  const [sharing, setSharing] = useState(false);
  const [target, setTarget] = useState('');
  const [shared, setShared] = useState(doc.shared_with || []);
  const [shareMessage, setShareMessage] = useState('');
  const [shareBusy, setShareBusy] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const editor = useEditor({
    extensions: [StarterKit, Underline],

    content: doc.content,

    onUpdate: () => {
      setDirty(true);
      setSaveError(false);
      setStatus('Unsaved changes');
    },
  });

  useEffect(() => {
    const warn = e => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', warn);

    return () => {
      window.removeEventListener('beforeunload', warn);
    };
  }, [dirty]);


  // Save document

  async function save() {
    if (!editor || busy) return;

    if (!title.trim()) {
      setStatus('Document title is required.');
      setSaveError(true);
      return;
    }

    setBusy(true);
    setSaveError(false);
    setStatus('Saving...');

    editor.setEditable(false, false);

    try {
      const result = await api(
        `documents/${doc.id}/`,
        'PATCH',
        {
          title: title.trim(),
          content: editor.getJSON(),
          revision,
        }
      );

      setRevision(result.revision);
      setTitle(result.title);
      setDirty(false);
      setStatus('Saved');

    } catch (e) {
      setStatus(e.message);
      setSaveError(true);

    } finally {
      editor.setEditable(true, false);
      setBusy(false);
    }
  }


  // Share document

  async function share(e) {
    e.preventDefault();

    if (!target.trim() || shareBusy) return;

    setShareBusy(true);
    setShareMessage('');

    try {
      const result = await api(
        `documents/${doc.id}/share/`,
        'POST',
        {
          username: target.trim(),
        }
      );

      setShared(result.shared_with);
      setTarget('');
      setShareMessage('Access granted successfully.');

    } catch (e) {
      setShareMessage(e.message);

    } finally {
      setShareBusy(false);
    }
  }

  if (!editor) {
    return (
      <div className="loading">
        Loading editor...
      </div>
    );
  }


  // Rich-text formatting tools

  const tools = [
    {
      label: 'B',
      title: 'Bold',
      key: 'bold',
      style: { fontWeight: 800 },
      action: () =>
        editor.chain().focus().toggleBold().run(),
    },

    {
      label: 'I',
      title: 'Italic',
      key: 'italic',
      style: { fontStyle: 'italic' },
      action: () =>
        editor.chain().focus().toggleItalic().run(),
    },

    {
      label: 'U',
      title: 'Underline',
      key: 'underline',
      style: { textDecoration: 'underline' },
      action: () =>
        editor.chain().focus().toggleUnderline().run(),
    },

    {
      label: 'H1',
      title: 'Heading 1',
      key: 'heading',
      attrs: { level: 1 },
      action: () =>
        editor.chain().focus()
          .toggleHeading({ level: 1 })
          .run(),
    },

    {
      label: 'H2',
      title: 'Heading 2',
      key: 'heading',
      attrs: { level: 2 },
      action: () =>
        editor.chain().focus()
          .toggleHeading({ level: 2 })
          .run(),
    },

    {
      label: '¶',
      title: 'Paragraph',
      key: 'paragraph',
      action: () =>
        editor.chain().focus().setParagraph().run(),
    },

    {
      label: '• List',
      title: 'Bulleted list',
      key: 'bulletList',
      action: () =>
        editor.chain().focus().toggleBulletList().run(),
    },

    {
      label: '1. List',
      title: 'Numbered list',
      key: 'orderedList',
      action: () =>
        editor.chain().focus().toggleOrderedList().run(),
    },
  ];

  return (
    <div className="editor-layout">

      <div className="editor-controls">

        <header className="editor-header">

          <div className="editor-heading">

            <button
              className="icon-button"
              title="Back to workspace"
              aria-label="Back to workspace"
              disabled={busy}
              onClick={() => {
                if (
                  !dirty ||
                  confirm('Discard unsaved changes?')
                ) {
                  onBack();
                }
              }}
            >
              <Icon name="arrow" />
            </button>

            <div className="document-symbol">
              <Icon name="document" size={26} />
            </div>

            <div className="editor-title-group">

              <input
                className="document-title"
                aria-label="Document title"
                maxLength={150}
                value={title}
                disabled={busy}
                onChange={e => {
                  setTitle(e.target.value);
                  setDirty(true);
                  setSaveError(false);
                  setStatus('Unsaved changes');
                }}
              />

              <div className="editor-meta">

                {doc.owned
                  ? 'Owned by you'
                  : `Shared by ${doc.owner}`}

                <span>·</span>

                <span
                  role="status"
                  className={
                    saveError
                      ? 'status-error'
                      : dirty
                        ? 'status-unsaved'
                        : 'status-saved'
                  }
                >
                  {status}
                </span>

              </div>
            </div>
          </div>

          <div className="editor-actions">

            <button
              className="secondary"
              onClick={() =>
                setSharing(value => !value)
              }
            >
              <Icon name="users" size={18} />
              Share
            </button>

            <button
              className="primary"
              disabled={busy}
              onClick={save}
            >
              <Icon name="check" size={18} />

              {busy ? 'Saving...' : 'Save document'}
            </button>

          </div>
        </header>


        {/* Formatting toolbar */}

        <div className="format-toolbar">

          <button
            title="Undo"
            aria-label="Undo"
            disabled={busy}
            onMouseDown={e => e.preventDefault()}
            onClick={() =>
              editor.chain().focus().undo().run()
            }
          >
            ↶
          </button>

          <button
            title="Redo"
            aria-label="Redo"
            disabled={busy}
            onMouseDown={e => e.preventDefault()}
            onClick={() =>
              editor.chain().focus().redo().run()
            }
          >
            ↷
          </button>

          <span className="toolbar-divider" />

          {tools.map(tool => (
            <button
              key={tool.title}
              title={tool.title}
              aria-label={tool.title}
              aria-pressed={
                editor.isActive(tool.key, tool.attrs)
              }
              className={
                editor.isActive(tool.key, tool.attrs)
                  ? 'active'
                  : ''
              }
              style={tool.style}
              disabled={busy}
              onMouseDown={e => e.preventDefault()}
              onClick={tool.action}
            >
              {tool.label}
            </button>
          ))}

        </div>

      </div>


      {/* Editor body */}

      <div className="editor-body">

        <div className="paper">
          <EditorContent editor={editor} />
        </div>


        {/* Sharing panel */}

        {sharing && (
          <aside className="sharing-panel">

            <div className="sharing-heading">

              <h3>Share document</h3>

              <button
                className="icon-button"
                aria-label="Close sharing"
                onClick={() => setSharing(false)}
              >
                ×
              </button>

            </div>

            <p className="muted">
              Manage who can access this document.
            </p>

            <div className="person">

              <Avatar username={doc.owner} />

              <div>
                <strong>{doc.owner}</strong>
                <small>Document owner</small>
              </div>

              <span className="role-tag">
                Owner
              </span>

            </div>

            {shared.map(username => (
              <div className="person" key={username}>

                <Avatar username={username} />

                <div>
                  <strong>{username}</strong>
                  <small>Shared access</small>
                </div>

                <span className="role-tag">
                  Editor
                </span>

              </div>
            ))}

            {doc.owned ? (
              <form
                className="share-form"
                onSubmit={share}
              >

                <label htmlFor="share-user">
                  Invite a teammate
                </label>

                <input
                  id="share-user"
                  placeholder="Enter username"
                  value={target}
                  onChange={e =>
                    setTarget(e.target.value)
                  }
                  required
                />

                <button
                  className="primary"
                  disabled={shareBusy}
                >
                  {shareBusy
                    ? 'Sharing...'
                    : 'Grant edit access'}
                </button>

              </form>
            ) : (
              <p className="muted">
                Only the document owner can grant access.
              </p>
            )}

            {shareMessage && (
              <p className="share-message" role="status">
                {shareMessage}
              </p>
            )}

          </aside>
        )}

      </div>


      {/* Editor footer */}

      <footer className="editor-footer">

        <span>CollabDocs workspace</span>

        <span>
          {editor.getText().trim()
            ? editor.getText().trim().split(/\s+/).length
            : 0} words
        </span>

      </footer>

    </div>
  );
}


// ========================================
// DOCUMENT CARD
// ========================================

function DocumentCard({
  document: d,
  busy,
  onOpen,
  onDelete,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleOutside(event) {
      if (!menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener(
      'pointerdown',
      handleOutside
    );

    document.addEventListener(
      'keydown',
      handleEscape
    );

    return () => {
      document.removeEventListener(
        'pointerdown',
        handleOutside
      );

      document.removeEventListener(
        'keydown',
        handleEscape
      );
    };
  }, [menuOpen]);

  return (
    <div className="document-card-wrapper">

      <button
        type="button"
        className="document-card"
        disabled={busy}
        onClick={() => onOpen(d)}
      >

        <div className="document-preview">

          <div className="mini-paper">
            <Icon name="document" size={25} />

            <div />
            <div />
            <div />
          </div>

        </div>

        <div className="document-info">

          <strong>{d.title}</strong>

          <span className="document-owner">

            <Avatar username={d.owner} />

            {d.owned ? 'You' : d.owner}

            <span className="role-tag">
              {d.owned ? 'Owner' : 'Editor'}
            </span>

          </span>

          <small className="document-date">

            <Icon name="clock" size={14} />

            {new Date(
              d.updated_at
            ).toLocaleDateString()}

          </small>

        </div>

      </button>


      {/* Only owners can see the delete menu */}

      {d.owned && (
        <div
          className="document-menu-wrapper"
          ref={menuRef}
        >

          <button
            ref={triggerRef}
            type="button"
            className="document-menu-trigger"
            title="Document options"
            aria-label={`Options for ${d.title}`}
            aria-expanded={menuOpen}
            disabled={busy}
            onClick={() =>
              setMenuOpen(value => !value)
            }
          >
            <Icon name="more" size={20} />
          </button>

          {menuOpen && (
            <div className="document-menu-dropdown">

              <button
                type="button"
                className="delete-menu-button"
                disabled={busy}
                onClick={() => {
                  setMenuOpen(false);
                  triggerRef.current?.focus();
                  onDelete(d);
                }}
              >
                <Icon name="trash" size={18} />

                Delete document
              </button>

            </div>
          )}

        </div>
      )}

    </div>
  );
}


// ========================================
// DELETE CONFIRMATION MODAL
// ========================================

function DeleteModal({
  doc,
  busy,
  error,
  onCancel,
  onConfirm,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="delete-modal"
      aria-labelledby="delete-modal-title"
      aria-describedby="delete-modal-description"
      onCancel={event => {
        event.preventDefault();

        if (!busy) {
          onCancel();
        }
      }}
    >

      <div className="delete-modal-content">

        <div className="delete-modal-icon">
          <Icon name="trash" size={28} />
        </div>

        <h2 id="delete-modal-title">
          Delete document?
        </h2>

        <p id="delete-modal-description">
          Are you sure you want to delete
          <strong> "{doc.title}"</strong>?
        </p>

        <div className="delete-warning">
          This document will be permanently deleted.
          Anyone with shared access will also lose access.
          This action cannot be undone.
        </div>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <div className="delete-modal-actions">

          <button
            type="button"
            className="secondary cancel-delete-button"
            disabled={busy}
            onClick={onCancel}
            autoFocus
          >
            Cancel
          </button>

          <button
            type="button"
            className="danger-button"
            disabled={busy}
            onClick={onConfirm}
          >
            <Icon name="trash" size={18} />

            {busy
              ? 'Deleting...'
              : 'Delete document'}
          </button>

        </div>

      </div>

    </dialog>
  );
}


// ========================================
// MAIN APPLICATION
// ========================================

function App() {
  const [user, setUser] = useState(undefined);
  const [docs, setDocs] = useState([]);
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  // Delete document states

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [notification, setNotification] = useState('');


  // Load all accessible documents

  async function load() {
    try {
      setDocs(await api('documents/'));

    } catch (e) {
      setError(e.message);
    }
  }


  // Check existing session

  useEffect(() => {
    api('session/')
      .then(result => {
        setUser(result.username);
      })
      .catch(e => {
        setError(e.message);
        setUser(null);
      });
  }, []);


  // Load documents after login

  useEffect(() => {
    if (user) {
      load();
    }
  }, [user]);


  // Automatically dismiss notifications

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      setNotification('');
    }, 4000);

    return () => clearTimeout(timer);
  }, [notification]);


  // Handle API operations

  async function act(fn) {
    setError('');
    setBusy(true);

    try {
      await fn();

    } catch (e) {
      setError(e.message);

    } finally {
      setBusy(false);
    }
  }


  // Logout

  function logout() {
    return act(async () => {
      await api('session/', 'DELETE');

      setUser(null);
      setDocs([]);
      setDoc(null);
      setSearch('');
      setFilter('all');

      setDeleteTarget(null);
      setDeleteError('');
      setNotification('');
    });
  }


  // Open delete confirmation modal

  function openDeleteModal(selectedDocument) {
    if (!selectedDocument.owned) return;

    setDeleteError('');
    setNotification('');
    setDeleteTarget(selectedDocument);
  }


  // Close delete confirmation modal

  function closeDeleteModal() {
    if (deleteBusy) return;

    setDeleteTarget(null);
    setDeleteError('');
  }


  // Delete document

  async function deleteDocument() {
    if (!deleteTarget || deleteBusy) return;

    const documentId = deleteTarget.id;
    const documentTitle = deleteTarget.title;

    setDeleteBusy(true);
    setDeleteError('');

    try {
      await api(
        `documents/${documentId}/`,
        'DELETE'
      );

      // Remove deleted document from dashboard

      setDocs(previousDocs =>
        previousDocs.filter(
          d => d.id !== documentId
        )
      );

      setDeleteTarget(null);

      setNotification(
        `"${documentTitle}" deleted successfully.`
      );

    } catch (e) {
      setDeleteError(e.message);

    } finally {
      setDeleteBusy(false);
    }
  }


  // Loading screen

  if (user === undefined) {
    return (
      <div className="loading">
        Loading your workspace...
      </div>
    );
  }


  // Login screen

  if (!user) {
    return (
      <Login
        error={error}
        busy={busy}
        onLogin={(username, password) =>
          act(async () => {
            const result = await api(
              'session/',
              'POST',
              {
                username,
                password,
              }
            );

            setUser(result.username);
          })
        }
      />
    );
  }


  // Document editor screen

  if (doc) {
    return (
      <Editor
        key={doc.id}
        doc={doc}
        onBack={() => {
          setDoc(null);
          load();
        }}
      />
    );
  }


  // Document statistics

  const ownedCount = docs.filter(
    d => d.owned
  ).length;

  const sharedCount = docs.filter(
    d => !d.owned
  ).length;


  // Search documents

  const filteredDocs = docs.filter(d =>
    `${d.title} ${d.owner}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );


  // Sidebar navigation

  const navigation = [
    {
      id: 'all',
      label: 'All documents',
      icon: 'home',
      count: docs.length,
    },

    {
      id: 'owned',
      label: 'Owned by me',
      icon: 'document',
      count: ownedCount,
    },

    {
      id: 'shared',
      label: 'Shared with me',
      icon: 'users',
      count: sharedCount,
    },
  ];


  // Create new document

  const createDocument = () =>
    act(async () => {
      setDoc(
        await api('documents/', 'POST')
      );
    });


  // Import text document

  function importFile(e) {
    const file = e.target.files[0];

    e.target.value = '';

    if (!file) return;

    act(async () => {
      if (!file.name.toLowerCase().endsWith('.txt')) {
        throw new Error(
          'Please select a .txt file.'
        );
      }

      if (file.size > 100000) {
        throw new Error(
          'File must be 100 KB or smaller.'
        );
      }

      const data = new FormData();

      data.append('file', file);

      setDoc(
        await api(
          'documents/import/',
          'POST',
          data
        )
      );
    });
  }


  // Open existing document

  function openDocument(selectedDocument) {
    return act(async () => {
      setDoc(
        await api(
          `documents/${selectedDocument.id}/`
        )
      );
    });
  }


  // ========================================
  // DASHBOARD
  // ========================================

  return (
    <div className="workspace">

      {/* Sidebar */}

      <aside className="sidebar">

        <Brand />

        <button
          className="primary sidebar-create"
          disabled={busy || deleteBusy}
          onClick={createDocument}
        >
          <Icon name="plus" />

          New document
        </button>

        <span className="sidebar-label">
          WORKSPACE
        </span>

        <nav className="navigation">

          {navigation.map(item => (
            <button
              key={item.id}
              className={
                filter === item.id
                  ? 'selected'
                  : ''
              }
              aria-pressed={filter === item.id}
              onClick={() =>
                setFilter(item.id)
              }
            >
              <Icon name={item.icon} size={19} />

              <span>{item.label}</span>

              <small>{item.count}</small>
            </button>
          ))}

        </nav>

        <div className="sidebar-bottom">

          <ProfileMenu
            username={user}
            location="sidebar"
            busy={busy || deleteBusy}
            onLogout={logout}
          />

          <button
            className="logout-button"
            disabled={busy || deleteBusy}
            onClick={logout}
          >
            <Icon name="logout" size={18} />

            Sign out
          </button>

        </div>

      </aside>


      {/* Main workspace */}

      <div className="workspace-content">

        {/* Top navigation */}

        <header className="workspace-header">

          <div className="breadcrumb">
            Workspace <span>/</span> Documents
          </div>

          <div className="search-box">

            <Icon name="search" size={18} />

            <input
              aria-label="Search documents"
              placeholder="Search documents..."
              value={search}
              onChange={e =>
                setSearch(e.target.value)
              }
            />

          </div>

          <ProfileMenu
            username={user}
            location="header"
            busy={busy || deleteBusy}
            onLogout={logout}
          />

        </header>


        {/* Dashboard content */}

        <main className="dashboard">

          <div className="welcome">

            <span className="eyebrow">
              YOUR WORKSPACE
            </span>

            <h1>
              Welcome back,{' '}
              {user.charAt(0).toUpperCase() +
                user.slice(1)}
            </h1>

            <p>
              A place for your ideas, documents and teamwork.
            </p>

          </div>


          {/* Statistics cards */}

          <div className="stats-grid">

            {navigation.map(item => (
              <div
                className="stat-card"
                key={item.id}
              >

                <div className="stat-icon">
                  <Icon name={item.icon} size={23} />
                </div>

                <div>
                  <span>{item.label}</span>

                  <strong>{item.count}</strong>
                </div>

              </div>
            ))}

          </div>


          {/* Quick actions */}

          <div className="quick-actions">

            <button
              className="action-card"
              disabled={busy || deleteBusy}
              onClick={createDocument}
            >

              <div className="action-icon">
                <Icon name="plus" size={26} />
              </div>

              <div>
                <strong>Blank document</strong>

                <span>
                  Start with a fresh page
                </span>
              </div>

            </button>


            {/* Import document */}

            <label className="action-card upload-card">

              <div className="action-icon upload-icon">
                <Icon name="upload" size={25} />
              </div>

              <div>
                <strong>Import document</strong>

                <span>
                  .txt · UTF-8 · Maximum 100 KB
                </span>
              </div>

              <input
                type="file"
                aria-label="Import text document"
                accept=".txt"
                disabled={busy || deleteBusy}
                onChange={importFile}
              />

            </label>

          </div>


          {/* Error handling */}

          {error && (
            <div
              className="error-message"
              role="alert"
            >
              {error}
            </div>
          )}

          {busy && (
            <p role="status">
              Please wait...
            </p>
          )}


          {/* Owned and shared documents */}

          {[true, false]
            .filter(owned =>
              filter === 'all' ||
              (filter === 'owned' && owned) ||
              (filter === 'shared' && !owned)
            )
            .map(owned => {
              const items = filteredDocs.filter(
                d => d.owned === owned
              );

              return (
                <section
                  className="document-section"
                  key={String(owned)}
                >

                  <div className="section-heading">

                    <h2>
                      {owned
                        ? 'Owned by me'
                        : 'Shared with me'}
                    </h2>

                    <span>
                      {items.length}{' '}
                      {items.length === 1
                        ? 'document'
                        : 'documents'}
                    </span>

                  </div>


                  {/* Document cards */}

                  <div className="document-grid">

                    {items.map(d => (
                      <DocumentCard
                        key={d.id}
                        document={d}
                        busy={busy || deleteBusy}
                        onOpen={openDocument}
                        onDelete={openDeleteModal}
                      />
                    ))}

                  </div>


                  {/* Empty state */}

                  {!items.length && (
                    <div className="empty-state">

                      <Icon
                        name={
                          owned
                            ? 'document'
                            : 'users'
                        }
                        size={30}
                      />

                      <strong>
                        {search
                          ? 'No matching documents'
                          : 'No documents yet'}
                      </strong>

                      <p>
                        {search
                          ? 'Try a different search term.'
                          : owned
                            ? 'Create your first document to get started.'
                            : 'Documents shared with you will appear here.'}
                      </p>

                    </div>
                  )}

                </section>
              );
            })}


          {/* Dashboard footer */}

          <footer className="dashboard-footer">
            CollabDocs — A better way to work together.
          </footer>


          {/* Delete confirmation modal */}

          {deleteTarget && (
            <DeleteModal
              doc={deleteTarget}
              busy={deleteBusy}
              error={deleteError}
              onCancel={closeDeleteModal}
              onConfirm={deleteDocument}
            />
          )}


          {/* Success notification */}

          {notification && (
            <div
              className="success-toast"
              role="status"
            >

              <div className="toast-icon">
                <Icon name="check" size={20} />
              </div>

              <div className="toast-content">

                <strong>Success</strong>

                <span>{notification}</span>

              </div>

              <button
                type="button"
                className="toast-close"
                aria-label="Dismiss notification"
                onClick={() =>
                  setNotification('')
                }
              >
                ×
              </button>

            </div>
          )}

        </main>

      </div>

    </div>
  );
}


// ========================================
// RENDER APPLICATION
// ========================================

createRoot(
  document.getElementById('root')
).render(<App />);