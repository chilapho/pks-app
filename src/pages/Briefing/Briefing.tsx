import { SurfaceCard } from '../../components/SurfaceCard/SurfaceCard.tsx';
import { ScriptPanel } from '../../components/ScriptPanel/ScriptPanel.tsx';
import './Briefing.css';

export function Briefing() {
  return (
    <div className="briefing-container">
      <SurfaceCard className="briefing-card">
        <label htmlFor="briefing-script" className="briefing-title">Briefing Script</label>

        <ScriptPanel variant="script" id="briefing-script">
          <p>
            Welcome to the experiment. Thank you for taking the time to participate
            today.
          </p>
          <p>
            In a moment, we will begin the data collection phase. During this
            time, you will be asked to remain seated comfortably while the
            system records your responses.
          </p>
          <p>
            Please try to minimize sudden movements, as this can affect the
            quality of the sensor data. You will see a real-time graph on the
            screen indicating that data is being successfully captured.
          </p>
          <p>
            The experiment is divided into several short segments. The
            administrator will guide you through each one. If at any point you
            feel uncomfortable or wish to stop, you may inform the administrator
            or use the controls provided to abort the experiment.
          </p>
          <p>
            Do you have any questions before we begin? If not, please proceed
            when you are ready.
          </p>
        </ScriptPanel>
      </SurfaceCard>
    </div>
  );
}