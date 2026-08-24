import { Progress, ProgressLabel } from "@/components/ui/progress";

interface Props {
  currentStep: number;
  totalSteps: number;
}

export default function StepProgress({ currentStep, totalSteps }: Props) {
  const progress = (currentStep / totalSteps) * 100

  return (
    <div className="mb-4">
      <Progress value={progress}>
        <ProgressLabel className='text-muted-foreground text-sm mb-1'>
          Passo {currentStep} de {totalSteps}
        </ProgressLabel>
      </Progress>
    </div>
  )
}
