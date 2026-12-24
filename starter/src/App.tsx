import { FolderCog, SquareTerminal } from 'lucide-react';
import { useState } from 'react';
import { CopyCommand, Dialog, Field, ThemePicker } from 'util-styleguide';

const PAGES = [
  { id: 'settings', title: 'Settings', about: 'Choose the folder', Icon: FolderCog },
  { id: 'command', title: 'Command', about: 'Ready to copy', Icon: SquareTerminal },
] as const;

export function App() {
  const [page, setPage] = useState<(typeof PAGES)[number]['id']>('settings');
  const [folder, setFolder] = useState('C:\\Example');
  const [isShowingAbout, setShowingAbout] = useState(false);

  return (
    <div className="app">
      <header>
        <span className="brand">New util</span>
        <div className="toolbar" role="toolbar" aria-label="Page">
          <ThemePicker storageKey="new-util.theme" />
        </div>
      </header>

      <div className="workspace">
        <nav aria-label="Steps">
          <h2>Steps</h2>
          <ul>
            {PAGES.map(({ id, title, about, Icon }) => (
              <li key={id}>
                <button type="button" aria-current={id === page ? 'page' : undefined} onClick={() => setPage(id)}>
                  <span className="type-icon off">
                    <Icon size={20} aria-hidden />
                  </span>
                  <span className="type-name">{title}</span>
                  <span className="quiet">{about}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <main className="page">
          {page === 'settings' ? (
            <>
              <h1>Settings</h1>
              <Field
                label="Folder"
                hint="The full path, such as C:\Example."
                value={folder}
                check={(value) => (/^[a-z]:\\/i.test(value) ? null : { message: 'Start with a drive, such as C:\\.' })}
                onCommit={setFolder}
              />
            </>
          ) : (
            <>
              <h1>Command</h1>
              <CopyCommand title="List the folder" text={`Get-ChildItem -LiteralPath '${folder.replaceAll("'", "''")}'`}>
                <p>Open PowerShell, then run:</p>
              </CopyCommand>
            </>
          )}
        </main>
      </div>

      <footer>
        <button type="button" className="link" onClick={() => setShowingAbout(true)}>
          About
        </button>
      </footer>

      {isShowingAbout && (
        <Dialog title="About this site" onCancel={() => setShowingAbout(false)}>
          <p>Say what this util is for. Your entries stay on your PC.</p>
        </Dialog>
      )}
    </div>
  );
}
