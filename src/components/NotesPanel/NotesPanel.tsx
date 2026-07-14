import { Button } from '../Button/Button.tsx';
import './NotesPanel.css';

interface NotesPanelProps {
  title?: string;
  notes: string;
  onChange?: (value: string) => void;
  onSave?: () => void;
  isSaving?: boolean;
  originalNotes?: string;
  readOnly?: boolean;
}

export function NotesPanel({
  title = "Notes and Annotations",
  notes,
  onChange,
  onSave,
  isSaving = false,
  originalNotes = "",
  readOnly = false
}: NotesPanelProps) {
  return (
    <div className="notes-panel-wrapper">
      <h3 className="notes-panel-title">{title}</h3>
      <textarea
        className="notes-panel-textarea"
        placeholder={readOnly ? "No notes or annotations recorded." : "Type notes and annotations here..."}
        value={notes}
        onChange={(e) => onChange?.(e.target.value)}
        readOnly={readOnly}
      />
      {!readOnly && onSave && (
        <div className="notes-panel-footer">
          <Button 
            onClick={onSave} 
            disabled={isSaving || notes === originalNotes}
            variant="primary" 
            size="md"
          >
            {isSaving ? 'Saving...' : 'Save Notes'}
          </Button>
        </div>
      )}
    </div>
  );
}
