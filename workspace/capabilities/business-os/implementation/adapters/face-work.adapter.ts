export class FaceWorkAdapter {
  constructor(
    private readonly faceService: any,
    private readonly workRegistry: any,
    private readonly evidenceEngine: any
  ) {}

  async getAvailableWorkActions(seatId: string, companionId: string) {
    const face = await this.faceService.getFaceForSeat(seatId, companionId);
    return face.availableActions.map((action: any) => ({
      workIntent: action.actionId.replace('.', ':'),
      domain: action.domain,
      label: action.label,
      description: action.description,
      requiredAutonomy: action.requiredAutonomy
    }));
  }

  async executeWorkFromFace(companionId: string, actionId: string, parameters: Record<string, any>) {
    const validation = await this.faceService.validateFaceAction(companionId, actionId, parameters);
    if (!validation.valid) throw new Error(validation.reason);

    const faceResult = await this.faceService.executeAction(companionId, actionId, parameters);
    const workIntent = actionId.replace('.', ':');
    
    const work = await this.workRegistry.create({
      intent: workIntent,
      domain: faceResult.result.domain,
      input: parameters,
      actorId: companionId
    });

    await this.evidenceEngine.recordExecution({
      workId: work.id,
      companionId,
      actionId,
      result: faceResult,
      timestamp: new Date().toISOString()
    });

    return { work, faceResult };
  }
}