export interface CompanionConversation {
  id: string;
  title: string | null;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  maxMessages: number;
  warningThreshold: number;
}

export interface CompanionConversationPage {
  items: CompanionConversation[];
  nextCursor: string | null;
}

export interface CompanionMessage {
  id: string;
  sequence: number;
  role: "USER" | "ASSISTANT";
  content: string;
  createdAt: string;
}

export interface CompanionMessagePage {
  items: CompanionMessage[];
  nextBeforeSequence: number | null;
}

export interface CompanionQuotaItem {
  quotaType: string;
  displayName: string;
  used: number;
  limit: number;
  remaining: number;
  unit: string;
  period: string;
  windowStartAt?: string;
  windowEndsAt: string;
  allowanceStartAt?: string;
  status: string;
  overLimitAmount?: number;
}

export interface CompanionQuotaUsage {
  items: CompanionQuotaItem[];
}

export type CompanionMemoryCategory = "FACT" | "GOAL" | "PREFERENCE" | "OBSERVATION" | "EXPERIENCE";
export interface CompanionMemory {
  id: string;
  category: CompanionMemoryCategory;
  content: string;
  source: "EXPLICIT" | "INFERRED";
  version: number;
  createdAt: string;
  updatedAt: string;
}
export interface CompanionMemoryPage {
  items: CompanionMemory[];
  nextCursor: string | null;
}
export interface CompanionMemoryOperation {
  operationId: string;
  action: "CREATED" | "UPDATED" | "DELETED";
  memoryId: string;
  version: number;
}
export interface CompanionMemoryOperationReceipt extends CompanionMemoryOperation {
  conversationId: string;
}

export type ScreenContextReference =
  | { type: "TOPIC_OVERVIEW"; topicId: string }
  | { type: "TOPIC_LEARNING_POSITION"; attemptId: string; stage: "CONTEXT" | "VOCAB" | "EXPRESSIONS"; itemIndex: number };

export interface AvailableScreenContext {
  label: string;
  reference: ScreenContextReference;
}

export interface CompanionTurnRequest {
  turnId: string;
  content: string;
  retry: boolean;
  screenContext?: ScreenContextReference;
}

export interface FirstTurnStatus {
  turnId: string;
  state: "ACTIVE" | "COMPLETED" | "INCOMPLETE" | "CANCELLED" | "DELETED";
  conversation: CompanionConversation | null;
  userMessage: CompanionMessage | null;
  assistantMessage: CompanionMessage | null;
  retryEligible: boolean;
}

export type CompanionTurnEvent =
  | { event: "admitted"; data: FirstTurnStatus }
  | { event: "delta"; data: { text: string } }
  | {
      event: "completed";
      data: {
        turnId: string;
        assistantMessage: CompanionMessage;
        messageCount: number;
        maxMessages: number;
        warning: boolean;
      };
    }
  | {
      event: "error";
      data: { turnId: string; code: string; detail: string; retryable: boolean };
    }
  | { event: "status"; data: { code: "ASSESSMENT_LOOKUP" | string } }
  | { event: "memory_operation"; data: CompanionMemoryOperation };

export interface CompanionProblem {
  status?: number;
  code?: string;
  detail?: string;
  title?: string;
  retryable?: boolean;
}

export class CompanionApiError extends Error {
  readonly status?: number;
  readonly code?: string;
  readonly retryable?: boolean;

  constructor(message: string, problem: CompanionProblem = {}) {
    super(message);
    this.name = "CompanionApiError";
    this.status = problem.status;
    this.code = problem.code;
    this.retryable = problem.retryable;
  }
}

export type CompanionMode = "home" | "history" | "conversation" | "memory";
export type CompanionStreamState = "idle" | "connecting" | "streaming" | "reconciling";

export interface CompanionState {
  panelOpen: boolean;
  panelMinimized: boolean;
  mode: CompanionMode;
  recentConversations: CompanionConversation[];
  historyConversations: CompanionConversation[];
  historyCursor: string | null;
  hasMoreHistory: boolean;
  activeConversation: CompanionConversation | null;
  messages: CompanionMessage[];
  messagesBeforeSequence: number | null;
  hasOlderMessages: boolean;
  quota: CompanionQuotaItem | null;
  draft: string;
  attachedContext: AvailableScreenContext | null;
  stream: CompanionStreamState;
  partialText: string;
  statusCode: "ASSESSMENT_LOOKUP" | "STOPPED" | "INTERRUPTED" | null;
  error: string | null;
  retryAvailable: boolean;
  incomplete: boolean;
  isHomeLoading: boolean;
  isHistoryLoading: boolean;
  isMessagesLoading: boolean;
  isQuotaLoading: boolean;
  isSending: boolean;
  /** Locks the first-turn request until its canonical receipt is reconciled. */
  firstAdmissionPending: boolean;
  /** Explicit user recovery is needed; ordinary automatic reconciliation is not a warning. */
  firstRecoveryRequired: boolean;
  /** Local, unacknowledged submission preview, never a persisted message. */
  pendingQuestion: { turnId: string; content: string; contextLabel?: string } | null;
  isAtCapacity: boolean;
  canSubmit: boolean;
  memories: CompanionMemory[];
  memoryCursor: string | null;
  memoryCategory: CompanionMemoryCategory | "ALL";
  memoryLoading: boolean;
  memoryError: string | null;
  automaticMemoryEnabled: boolean;
  memorySettingsLoading: boolean;
  memorySettingsReady: boolean;
  memorySettingsError: string | null;
  memoryOperations: CompanionMemoryOperationReceipt[];
  memoryMutationLoading: boolean;
}

export interface CompanionContextValue {
  state: CompanionState;
  availableContext: AvailableScreenContext | null;
  registerScreenContext: (context: AvailableScreenContext) => () => void;
  attachAvailableContext: () => void;
  removeAttachedContext: () => void;
  openPanel: () => void;
  closePanel: () => void;
  minimizePanel: () => void;
  setMode: (mode: CompanionMode) => void;
  setDraft: (draft: string) => void;
  loadHome: () => Promise<void>;
  loadHistory: () => Promise<void>;
  loadMoreHistory: () => Promise<void>;
  openConversation: (conversation: CompanionConversation | string) => Promise<void>;
  loadOlderMessages: () => Promise<void>;
  startNewConversation: () => void;
  checkFirstAdmission: (cancel: boolean) => Promise<void>;
  deleteConversation: (conversationId: string) => Promise<void>;
  submitTurn: () => Promise<void>;
  retryTurn: () => Promise<void>;
  stopTurn: () => void;
  refreshQuota: () => Promise<void>;
  loadMemories: (category?: CompanionMemoryCategory | "ALL", before?: string) => Promise<void>;
  updateMemory: (memory: CompanionMemory, content: string) => Promise<boolean>;
  forgetMemory: (memory: CompanionMemory) => Promise<void>;
  loadMemorySettings: () => Promise<void>;
  setAutomaticMemoryEnabled: (enabled: boolean) => Promise<void>;
}
