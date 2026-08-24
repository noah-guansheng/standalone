import { MedusaError, ModuleProvider, Modules } from "@medusajs/framework/utils"
import type {
  AuthTypes,
  Context,
  IAuthVerificationProvider,
} from "@medusajs/framework/types"

import {
  DEFAULT_OTP_DIGITS,
  DEFAULT_OTP_TTL_SECONDS,
  generateOtpCode,
  hashOtpCode,
  OTP_CODE_PROVIDER,
} from "./otp-code"

type AuthVerificationService = {
  list: (
    filters: Record<string, unknown>,
    config?: Record<string, unknown>,
    sharedContext?: Context
  ) => Promise<AuthTypes.AuthVerificationDTO[]>
  create: (
    data: Record<string, unknown>,
    sharedContext?: Context
  ) => Promise<AuthTypes.AuthVerificationDTO>
  update: (
    data: Record<string, unknown>,
    sharedContext?: Context
  ) => Promise<AuthTypes.AuthVerificationDTO>
}

type InjectedDependencies = {
  authVerificationService: AuthVerificationService
}

type OtpProviderOptions = {
  ttl_seconds?: number
  digits?: number
}

export class OtpVerificationProvider implements IAuthVerificationProvider {
  static identifier = OTP_CODE_PROVIDER

  readonly identifier = OTP_CODE_PROVIDER

  private readonly authVerificationService_: AuthVerificationService
  private readonly ttlSeconds_: number
  private readonly digits_: number

  constructor(
    { authVerificationService }: InjectedDependencies,
    options: OtpProviderOptions = {}
  ) {
    this.authVerificationService_ = authVerificationService
    this.ttlSeconds_ = options.ttl_seconds ?? DEFAULT_OTP_TTL_SECONDS
    this.digits_ = options.digits ?? DEFAULT_OTP_DIGITS
  }

  async request(
    data: AuthTypes.RequestAuthVerificationDTO,
    sharedContext?: Context
  ): Promise<AuthTypes.RequestAuthVerificationResponse> {
    const existing = await this.authVerificationService_.list(
      {
        auth_identity_id: data.auth_identity_id,
        entity_id: data.entity_id,
        entity_type: data.entity_type,
      },
      { take: 1, skip: 0 },
      sharedContext
    )

    if (existing.length && existing[0].verified_at) {
      return existing[0]
    }

    const code = generateOtpCode(this.digits_)
    const requestedAt = new Date()
    const expiresAt = new Date(requestedAt.getTime() + this.ttlSeconds_ * 1000)
    const payload = {
      code_provider: data.code_provider,
      provider_metadata: { token_hash: hashOtpCode(code) },
      requested_at: requestedAt,
      verified_at: null,
      metadata: data.metadata ?? null,
    }

    const verification = existing.length
      ? await this.authVerificationService_.update(
          { id: existing[0].id, ...payload },
          sharedContext
        )
      : await this.authVerificationService_.create(
          {
            auth_identity_id: data.auth_identity_id,
            entity_id: data.entity_id,
            entity_type: data.entity_type,
            ...payload,
          },
          sharedContext
        )

    return {
      ...verification,
      code,
      expires_at: expiresAt,
    }
  }

  async confirm(
    data: AuthTypes.ConfirmAuthVerificationDTO,
    sharedContext?: Context
  ): Promise<AuthTypes.ConfirmAuthVerificationResponse> {
    if (!data.code) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Verification code is required"
      )
    }

    const [verification] = await this.authVerificationService_.list(
      {
        provider_metadata: {
          token_hash: hashOtpCode(data.code.trim()),
        },
      },
      {},
      sharedContext
    )

    if (!verification || verification.verified_at) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "Verification code is invalid or already used"
      )
    }

    if (data.code_provider && data.code_provider !== verification.code_provider) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        `Verification code does not belong to provider "${data.code_provider}"`
      )
    }

    const expiresAt =
      new Date(verification.requested_at).getTime() + this.ttlSeconds_ * 1000
    if (expiresAt <= Date.now()) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "Verification code has expired"
      )
    }

    return await this.authVerificationService_.update(
      {
        id: verification.id,
        verified_at: new Date(),
      },
      sharedContext
    )
  }
}

export default ModuleProvider(Modules.AUTH, {
  services: [OtpVerificationProvider],
})
