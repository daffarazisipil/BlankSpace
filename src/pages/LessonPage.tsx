import { useNavigate, useParams } from 'react-router-dom'
import { LessonShell } from '../components/lesson/LessonShell'
import { CrumpledPaperFallback } from '../components/lesson/intro/CrumpledPaperFallback'
import { GalileoVacuumSandbox } from '../components/lesson/intro/GalileoVacuumSandbox'
import { HotCoffeeDisguiseChallenge } from '../components/lesson/intro/HotCoffeeDisguiseChallenge'
import { MeasureCarSandbox } from '../components/lesson/intro/MeasureCarSandbox'
import { PendulumFairTestSpotFlaw } from '../components/lesson/intro/PendulumFairTestSpotFlaw'
import { PhysicsNamingCards } from '../components/lesson/intro/PhysicsNamingCards'
import { TableBallTrajectoryHook } from '../components/lesson/intro/TableBallTrajectoryHook'
import { BikeRateCompareSandbox } from '../components/lesson/measurement/BikeRateCompareSandbox'
import { BrokenRulerSpotFlaw } from '../components/lesson/measurement/BrokenRulerSpotFlaw'
import { FuelEconomyDisguiseChallenge } from '../components/lesson/measurement/FuelEconomyDisguiseChallenge'
import { HandspanWoodHook } from '../components/lesson/measurement/HandspanWoodHook'
import { MeasurementNamingCards } from '../components/lesson/measurement/MeasurementNamingCards'
import { PipeUnitCompareSandbox } from '../components/lesson/measurement/PipeUnitCompareSandbox'
import { SnackPriceFallback } from '../components/lesson/measurement/SnackPriceFallback'
import { DimensionDetectorSandbox } from '../components/lesson/precision/DimensionDetectorSandbox'
import { HonestRulerHook } from '../components/lesson/precision/HonestRulerHook'
import { LabReportSpotFlaw } from '../components/lesson/precision/LabReportSpotFlaw'
import { MicrometerScrewSandbox } from '../components/lesson/precision/MicrometerScrewSandbox'
import { PendulumDimensionDisguise } from '../components/lesson/precision/PendulumDimensionDisguise'
import { SigFigAndJumpCommaSandbox } from '../components/lesson/precision/SigFigAndJumpCommaSandbox'
import { TruckMarbleFallback } from '../components/lesson/precision/TruckMarbleFallback'
import { VernierCaliperSandbox } from '../components/lesson/precision/VernierCaliperSandbox'
import { VernierRunnersFallback } from '../components/lesson/precision/VernierRunnersFallback'
import { WorkshopQcDisguise } from '../components/lesson/precision/WorkshopQcDisguise'
import { AirplaneRadarDisguise } from '../components/lesson/vector/AirplaneRadarDisguise'
import { CombineShadowsSandbox } from '../components/lesson/vector/CombineShadowsSandbox'
import { FlashlightShadowSandbox } from '../components/lesson/vector/FlashlightShadowSandbox'
import { OfficialNamingCards } from '../components/lesson/vector/OfficialNamingCards'
import { OppositeFloorFallback } from '../components/lesson/vector/OppositeFloorFallback'
import { RiverBoatChoice } from '../components/lesson/vector/RiverBoatChoice'
import { SuitcaseDisguiseChallenge } from '../components/lesson/vector/SuitcaseDisguiseChallenge'
import { VectorAngleSandbox } from '../components/lesson/vector/VectorAngleSandbox'
import { VectorMethodSpotFlaw } from '../components/lesson/vector/VectorMethodSpotFlaw'
import { VectorScaleDragSandbox } from '../components/lesson/vector/VectorScaleDragSandbox'
import { WalkingGridAnalogy } from '../components/lesson/vector/WalkingGridAnalogy'
import { AnalyticalTugOfWarSandbox } from '../components/lesson/vectorMath/AnalyticalTugOfWarSandbox'
import { BargeTugDisguise } from '../components/lesson/vectorMath/BargeTugDisguise'
import { DroneWindDisguise } from '../components/lesson/vectorMath/DroneWindDisguise'
import { ExtremeAngleShadowFallback } from '../components/lesson/vectorMath/ExtremeAngleShadowFallback'
import { ParallelogramDeriveSandbox } from '../components/lesson/vectorMath/ParallelogramDeriveSandbox'
import { QuadrantTwoSpotFlaw } from '../components/lesson/vectorMath/QuadrantTwoSpotFlaw'
import { RiverPythagorasHook } from '../components/lesson/vectorMath/RiverPythagorasHook'
import { SinCosOriginSandbox } from '../components/lesson/vectorMath/SinCosOriginSandbox'
import { EmergencyBrakeDisguise } from '../components/lesson/glbb/EmergencyBrakeDisguise'
import { FlattenRoofNoTimeSandbox } from '../components/lesson/glbb/FlattenRoofNoTimeSandbox'
import { GlbbGraphTrioSandbox } from '../components/lesson/glbb/GlbbGraphTrioSandbox'
import { NegativeAccelSpotFlaw } from '../components/lesson/glbb/NegativeAccelSpotFlaw'
import { PoliceChaseDisguise } from '../components/lesson/glbb/PoliceChaseDisguise'
import { SpeedometerJumpHook } from '../components/lesson/glbb/SpeedometerJumpHook'
import { TrapezoidAreaSplitSandbox } from '../components/lesson/glbb/TrapezoidAreaSplitSandbox'
import { TriangleHeightAtFallback } from '../components/lesson/glbb/TriangleHeightAtFallback'
import { AngleCannonSandbox } from '../components/lesson/projectile/AngleCannonSandbox'
import { CargoDropDisguise } from '../components/lesson/projectile/CargoDropDisguise'
import { CliffDropHorizontalHook } from '../components/lesson/projectile/CliffDropHorizontalHook'
import { ConstantVxGravityFallback } from '../components/lesson/projectile/ConstantVxGravityFallback'
import { FreeKickWallDisguise } from '../components/lesson/projectile/FreeKickWallDisguise'
import { ParabolaPeakSpotFlaw } from '../components/lesson/projectile/ParabolaPeakSpotFlaw'
import { PeakAndRangeSandbox } from '../components/lesson/projectile/PeakAndRangeSandbox'
import { TwoFlashlightsParabolaSandbox } from '../components/lesson/projectile/TwoFlashlightsParabolaSandbox'
import { DeepWellDisguise } from '../components/lesson/vertical/DeepWellDisguise'
import { FreeFallRoofSandbox } from '../components/lesson/vertical/FreeFallRoofSandbox'
import { NegativeDeltaYFallback } from '../components/lesson/vertical/NegativeDeltaYFallback'
import { PeakAccelSpotFlaw } from '../components/lesson/vertical/PeakAccelSpotFlaw'
import { RooftopThrowDisguise } from '../components/lesson/vertical/RooftopThrowDisguise'
import { RotateRoadVerticalSandbox } from '../components/lesson/vertical/RotateRoadVerticalSandbox'
import { ThrowUpSymmetrySandbox } from '../components/lesson/vertical/ThrowUpSymmetrySandbox'
import { VacuumDropHook } from '../components/lesson/vertical/VacuumDropHook'
import { ChaseIntersectionSandbox } from '../components/lesson/motion1d/ChaseIntersectionSandbox'
import { CourierDisplacementHook } from '../components/lesson/motion1d/CourierDisplacementHook'
import { DroneStepVtDisguise } from '../components/lesson/motion1d/DroneStepVtDisguise'
import { FlatLineAxisSpotFlaw } from '../components/lesson/motion1d/FlatLineAxisSpotFlaw'
import { TrainsMeetingDisguise } from '../components/lesson/motion1d/TrainsMeetingDisguise'
import { UnitCancelAreaFallback } from '../components/lesson/motion1d/UnitCancelAreaFallback'
import { VtAreaDisplacementSandbox } from '../components/lesson/motion1d/VtAreaDisplacementSandbox'
import { XtVtGraphOriginSandbox } from '../components/lesson/motion1d/XtVtGraphOriginSandbox'
import { GLBB_LESSON_TITLE, glbbLessonSteps } from '../data/glbbLessonSteps'
import { MEASUREMENT_LESSON_TITLE, measurementLessonSteps } from '../data/measurementLessonSteps'
import { MOTION_1D_LESSON_TITLE, motion1dLessonSteps } from '../data/motion1dLessonSteps'
import { getPracticeByLessonId } from '../data/practiceRegistry'
import { PHYSICS_INTRO_TITLE, physicsIntroSteps } from '../data/physicsIntroSteps'
import { PROJECTILE_LESSON_TITLE, projectileLessonSteps } from '../data/projectileLessonSteps'
import { PRECISION_LESSON_TITLE, precisionLessonSteps } from '../data/precisionLessonSteps'
import { VECTOR_LESSON_TITLE, vectorLessonSteps } from '../data/vectorLessonSteps'
import { VECTOR_MATH_LESSON_TITLE, vectorMathLessonSteps } from '../data/vectorMathLessonSteps'
import { VERTICAL_MOTION_TITLE, verticalMotionSteps } from '../data/verticalMotionSteps'
import { useMindmapProgress } from '../hooks/useMindmapProgress'
import type { LessonStep, LessonWidgetCallbacks } from '../types/lesson'
import { LessonPlaceholderPage } from './LessonPlaceholderPage'

function renderPhysicsIntroWidget(
  step: LessonStep,
  callbacks: LessonWidgetCallbacks,
  isSolved: boolean
) {
  switch (step.widget?.name) {
    case 'TableBallTrajectoryHook':
      return <TableBallTrajectoryHook key={step.id} step={step} callbacks={callbacks} />
    case 'GalileoVacuumSandbox':
      return (
        <GalileoVacuumSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'CrumpledPaperFallback':
      return <CrumpledPaperFallback key={step.id} />
    case 'MeasureCarSandbox':
      return (
        <MeasureCarSandbox key={step.id} step={step} callbacks={callbacks} isSolved={isSolved} />
      )
    case 'PendulumFairTestSpotFlaw':
      return (
        <PendulumFairTestSpotFlaw
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'PhysicsNamingCards':
      return (
        <PhysicsNamingCards key={step.id} step={step} callbacks={callbacks} isSolved={isSolved} />
      )
    case 'HotCoffeeDisguiseChallenge':
      return (
        <HotCoffeeDisguiseChallenge
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    default:
      return null
  }
}

function renderMeasurementWidget(
  step: LessonStep,
  callbacks: LessonWidgetCallbacks,
  isSolved: boolean
) {
  switch (step.widget?.name) {
    case 'HandspanWoodHook':
      return <HandspanWoodHook key={step.id} step={step} callbacks={callbacks} />
    case 'PipeUnitCompareSandbox':
      return (
        <PipeUnitCompareSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'BikeRateCompareSandbox':
      return (
        <BikeRateCompareSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'SnackPriceFallback':
      return <SnackPriceFallback key={step.id} />
    case 'BrokenRulerSpotFlaw':
      return (
        <BrokenRulerSpotFlaw
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'MeasurementNamingCards':
      return (
        <MeasurementNamingCards
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'FuelEconomyDisguiseChallenge':
      return (
        <FuelEconomyDisguiseChallenge
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    default:
      return null
  }
}

function renderPrecisionWidget(
  step: LessonStep,
  callbacks: LessonWidgetCallbacks,
  isSolved: boolean
) {
  switch (step.widget?.name) {
    case 'HonestRulerHook':
      return <HonestRulerHook key={step.id} step={step} callbacks={callbacks} />
    case 'VernierCaliperSandbox':
      return (
        <VernierCaliperSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'VernierRunnersFallback':
      return <VernierRunnersFallback key={step.id} />
    case 'MicrometerScrewSandbox':
      return (
        <MicrometerScrewSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'SigFigAndJumpCommaSandbox':
      return (
        <SigFigAndJumpCommaSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'TruckMarbleFallback':
      return <TruckMarbleFallback key={step.id} />
    case 'DimensionDetectorSandbox':
      return (
        <DimensionDetectorSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'LabReportSpotFlaw':
      return (
        <LabReportSpotFlaw key={step.id} step={step} callbacks={callbacks} isSolved={isSolved} />
      )
    case 'WorkshopQcDisguise':
      return (
        <WorkshopQcDisguise key={step.id} step={step} callbacks={callbacks} isSolved={isSolved} />
      )
    case 'PendulumDimensionDisguise':
      return (
        <PendulumDimensionDisguise
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    default:
      return null
  }
}

function renderVectorWidget(
  step: LessonStep,
  callbacks: LessonWidgetCallbacks,
  isSolved: boolean
) {
  switch (step.widget?.name) {
    case 'RiverBoatChoice':
      return <RiverBoatChoice key={step.id} step={step} callbacks={callbacks} />
    case 'VectorScaleDragSandbox':
      return (
        <VectorScaleDragSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'VectorAngleSandbox':
      return (
        <VectorAngleSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'WalkingGridAnalogy':
      return <WalkingGridAnalogy key={step.id} />
    case 'VectorMethodSpotFlaw':
      return (
        <VectorMethodSpotFlaw
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'FlashlightShadowSandbox':
      return (
        <FlashlightShadowSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'CombineShadowsSandbox':
      return (
        <CombineShadowsSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'OppositeFloorFallback':
      return <OppositeFloorFallback key={step.id} />
    case 'OfficialNamingCards':
      return (
        <OfficialNamingCards
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'SuitcaseDisguiseChallenge':
      return (
        <SuitcaseDisguiseChallenge
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'AirplaneRadarDisguise':
      return (
        <AirplaneRadarDisguise
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    default:
      return null
  }
}

function renderVectorMathWidget(
  step: LessonStep,
  callbacks: LessonWidgetCallbacks,
  isSolved: boolean
) {
  switch (step.widget?.name) {
    case 'RiverPythagorasHook':
      return <RiverPythagorasHook key={step.id} step={step} callbacks={callbacks} />
    case 'SinCosOriginSandbox':
      return (
        <SinCosOriginSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'ExtremeAngleShadowFallback':
      return <ExtremeAngleShadowFallback key={step.id} />
    case 'ParallelogramDeriveSandbox':
      return (
        <ParallelogramDeriveSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'AnalyticalTugOfWarSandbox':
      return (
        <AnalyticalTugOfWarSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'QuadrantTwoSpotFlaw':
      return (
        <QuadrantTwoSpotFlaw
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'BargeTugDisguise':
      return (
        <BargeTugDisguise key={step.id} step={step} callbacks={callbacks} isSolved={isSolved} />
      )
    case 'DroneWindDisguise':
      return (
        <DroneWindDisguise key={step.id} step={step} callbacks={callbacks} isSolved={isSolved} />
      )
    default:
      return null
  }
}

function renderMotion1dWidget(
  step: LessonStep,
  callbacks: LessonWidgetCallbacks,
  isSolved: boolean
) {
  switch (step.widget?.name) {
    case 'CourierDisplacementHook':
      return <CourierDisplacementHook key={step.id} step={step} callbacks={callbacks} />
    case 'XtVtGraphOriginSandbox':
      return (
        <XtVtGraphOriginSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'VtAreaDisplacementSandbox':
      return (
        <VtAreaDisplacementSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'UnitCancelAreaFallback':
      return <UnitCancelAreaFallback key={step.id} />
    case 'ChaseIntersectionSandbox':
      return (
        <ChaseIntersectionSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'FlatLineAxisSpotFlaw':
      return (
        <FlatLineAxisSpotFlaw
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'DroneStepVtDisguise':
      return (
        <DroneStepVtDisguise
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'TrainsMeetingDisguise':
      return (
        <TrainsMeetingDisguise
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    default:
      return null
  }
}

function renderGlbbWidget(
  step: LessonStep,
  callbacks: LessonWidgetCallbacks,
  isSolved: boolean
) {
  switch (step.widget?.name) {
    case 'SpeedometerJumpHook':
      return (
        <SpeedometerJumpHook
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'GlbbGraphTrioSandbox':
      return (
        <GlbbGraphTrioSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'TrapezoidAreaSplitSandbox':
      return (
        <TrapezoidAreaSplitSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'TriangleHeightAtFallback':
      return <TriangleHeightAtFallback key={step.id} />
    case 'FlattenRoofNoTimeSandbox':
      return (
        <FlattenRoofNoTimeSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'NegativeAccelSpotFlaw':
      return (
        <NegativeAccelSpotFlaw
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'EmergencyBrakeDisguise':
      return (
        <EmergencyBrakeDisguise
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'PoliceChaseDisguise':
      return (
        <PoliceChaseDisguise
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    default:
      return null
  }
}

function renderVerticalWidget(
  step: LessonStep,
  callbacks: LessonWidgetCallbacks,
  isSolved: boolean
) {
  switch (step.widget?.name) {
    case 'VacuumDropHook':
      return (
        <VacuumDropHook key={step.id} step={step} callbacks={callbacks} isSolved={isSolved} />
      )
    case 'RotateRoadVerticalSandbox':
      return (
        <RotateRoadVerticalSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'FreeFallRoofSandbox':
      return (
        <FreeFallRoofSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'NegativeDeltaYFallback':
      return <NegativeDeltaYFallback key={step.id} />
    case 'ThrowUpSymmetrySandbox':
      return (
        <ThrowUpSymmetrySandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'PeakAccelSpotFlaw':
      return (
        <PeakAccelSpotFlaw key={step.id} step={step} callbacks={callbacks} isSolved={isSolved} />
      )
    case 'DeepWellDisguise':
      return (
        <DeepWellDisguise key={step.id} step={step} callbacks={callbacks} isSolved={isSolved} />
      )
    case 'RooftopThrowDisguise':
      return (
        <RooftopThrowDisguise
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    default:
      return null
  }
}

function renderProjectileWidget(
  step: LessonStep,
  callbacks: LessonWidgetCallbacks,
  isSolved: boolean
) {
  switch (step.widget?.name) {
    case 'CliffDropHorizontalHook':
      return (
        <CliffDropHorizontalHook
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'TwoFlashlightsParabolaSandbox':
      return (
        <TwoFlashlightsParabolaSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'ConstantVxGravityFallback':
      return <ConstantVxGravityFallback key={step.id} />
    case 'PeakAndRangeSandbox':
      return (
        <PeakAndRangeSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'AngleCannonSandbox':
      return (
        <AngleCannonSandbox
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'ParabolaPeakSpotFlaw':
      return (
        <ParabolaPeakSpotFlaw
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    case 'CargoDropDisguise':
      return (
        <CargoDropDisguise key={step.id} step={step} callbacks={callbacks} isSolved={isSolved} />
      )
    case 'FreeKickWallDisguise':
      return (
        <FreeKickWallDisguise
          key={step.id}
          step={step}
          callbacks={callbacks}
          isSolved={isSolved}
        />
      )
    default:
      return null
  }
}

export function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>()
  const navigate = useNavigate()
  const { completeNodeById } = useMindmapProgress()

  if (lessonId === 'phy-01-intro') {
    return (
      <LessonShell
        key="phy-01-intro"
        lessonTitle={PHYSICS_INTRO_TITLE}
        steps={physicsIntroSteps}
        renderWidget={renderPhysicsIntroWidget}
        finalCtaLabel="Selesai & Buka Langkah Berikutnya di Mindmap"
        onCompleteAndReturn={() => {
          completeNodeById('phy-01-intro')
          navigate('/mindmap', { state: { unlockedFrom: 'phy-01-intro', unlockedAt: Date.now() } })
        }}
      />
    )
  }

  if (lessonId === 'phy-02-measurement') {
    return (
      <LessonShell
        key="phy-02-measurement"
        lessonTitle={MEASUREMENT_LESSON_TITLE}
        steps={measurementLessonSteps}
        renderWidget={renderMeasurementWidget}
        finalCtaLabel="Selesai & Buka Langkah Berikutnya di Mindmap"
        onCompleteAndReturn={() => {
          completeNodeById('phy-02-measurement')
          navigate('/mindmap', {
            state: { unlockedFrom: 'phy-02-measurement', unlockedAt: Date.now() },
          })
        }}
      />
    )
  }

  if (lessonId === 'phy-02b-precision') {
    return (
      <LessonShell
        key="phy-02b-precision"
        lessonTitle={PRECISION_LESSON_TITLE}
        steps={precisionLessonSteps}
        renderWidget={renderPrecisionWidget}
        finalCtaLabel="Selesai & Kembali ke Mindmap"
        onCompleteAndReturn={() => {
          completeNodeById('phy-02b-precision')
          navigate('/mindmap', {
            state: { unlockedFrom: 'phy-02b-precision', unlockedAt: Date.now() },
          })
        }}
      />
    )
  }

  if (lessonId === 'phy-03-vector') {
    return (
      <LessonShell
        key="phy-03-vector"
        lessonTitle={VECTOR_LESSON_TITLE}
        steps={vectorLessonSteps}
        renderWidget={renderVectorWidget}
        finalCtaLabel="Selesai & Buka Langkah Berikutnya di Mindmap"
        onCompleteAndReturn={() => {
          completeNodeById('phy-03-vector')
          navigate('/mindmap', { state: { unlockedFrom: 'phy-03-vector', unlockedAt: Date.now() } })
        }}
      />
    )
  }

  if (lessonId === 'phy-04-vector-math') {
    return (
      <LessonShell
        key="phy-04-vector-math"
        lessonTitle={VECTOR_MATH_LESSON_TITLE}
        steps={vectorMathLessonSteps}
        renderWidget={renderVectorMathWidget}
        finalCtaLabel="Selesai & Buka Wilayah 1 di Mindmap"
        onCompleteAndReturn={() => {
          completeNodeById('phy-04-vector-math')
          navigate('/mindmap', {
            state: { unlockedFrom: 'phy-04-vector-math', unlockedAt: Date.now() },
          })
        }}
      />
    )
  }

  if (lessonId === 'phy-05-motion-1d') {
    const motionPractice = getPracticeByLessonId('phy-05-motion-1d')
    return (
      <LessonShell
        key="phy-05-motion-1d"
        lessonTitle={MOTION_1D_LESSON_TITLE}
        steps={motion1dLessonSteps}
        renderWidget={renderMotion1dWidget}
        finalCtaLabel="Selesai & Buka GLBB di Mindmap"
        practiceCta={
          motionPractice
            ? {
                label: `Uji Pemahaman · Latihan Bab (${motionPractice.questionCount} Soal)`,
                onClick: () => {
                  completeNodeById('phy-05-motion-1d')
                  navigate('/practice/phy-05-motion-1d')
                },
              }
            : undefined
        }
        onCompleteAndReturn={() => {
          completeNodeById('phy-05-motion-1d')
          navigate('/mindmap', {
            state: { unlockedFrom: 'phy-05-motion-1d', unlockedAt: Date.now() },
          })
        }}
      />
    )
  }

  if (lessonId === 'phy-06-glbb') {
    const glbbPractice = getPracticeByLessonId('phy-06-glbb')
    return (
      <LessonShell
        key="phy-06-glbb"
        lessonTitle={GLBB_LESSON_TITLE}
        steps={glbbLessonSteps}
        renderWidget={renderGlbbWidget}
        finalCtaLabel="Selesai & Buka Gerak Vertikal di Mindmap"
        practiceCta={
          glbbPractice
            ? {
                label: `Uji Pemahaman · Latihan Bab (${glbbPractice.questionCount} Soal)`,
                onClick: () => {
                  completeNodeById('phy-06-glbb')
                  navigate('/practice/phy-06-glbb')
                },
              }
            : undefined
        }
        onCompleteAndReturn={() => {
          completeNodeById('phy-06-glbb')
          navigate('/mindmap', {
            state: { unlockedFrom: 'phy-06-glbb', unlockedAt: Date.now() },
          })
        }}
      />
    )
  }

  if (lessonId === 'phy-06b-vertical') {
    const verticalPractice = getPracticeByLessonId('phy-06b-vertical')
    return (
      <LessonShell
        key="phy-06b-vertical"
        lessonTitle={VERTICAL_MOTION_TITLE}
        steps={verticalMotionSteps}
        renderWidget={renderVerticalWidget}
        finalCtaLabel="Selesai & Buka Gerak Parabola di Mindmap"
        practiceCta={
          verticalPractice
            ? {
                label: `Uji Pemahaman · Latihan Bab (${verticalPractice.questionCount} Soal)`,
                onClick: () => {
                  completeNodeById('phy-06b-vertical')
                  navigate('/practice/phy-06b-vertical')
                },
              }
            : undefined
        }
        onCompleteAndReturn={() => {
          completeNodeById('phy-06b-vertical')
          navigate('/mindmap', {
            state: { unlockedFrom: 'phy-06b-vertical', unlockedAt: Date.now() },
          })
        }}
      />
    )
  }

  if (lessonId === 'phy-07-projectile') {
    const projectilePractice = getPracticeByLessonId('phy-07-projectile')
    return (
      <LessonShell
        key="phy-07-projectile"
        lessonTitle={PROJECTILE_LESSON_TITLE}
        steps={projectileLessonSteps}
        renderWidget={renderProjectileWidget}
        finalCtaLabel="Tuntaskan Wilayah 1 (Kinematika) & Kembali ke Mindmap"
        practiceCta={
          projectilePractice
            ? {
                label: `Uji Pemahaman · Latihan Bab (${projectilePractice.questionCount} Soal)`,
                onClick: () => {
                  completeNodeById('phy-07-projectile')
                  navigate('/practice/phy-07-projectile')
                },
              }
            : undefined
        }
        onCompleteAndReturn={() => {
          completeNodeById('phy-07-projectile')
          navigate('/mindmap', {
            state: { unlockedFrom: 'phy-07-projectile', unlockedAt: Date.now() },
          })
        }}
      />
    )
  }

  return <LessonPlaceholderPage />
}
