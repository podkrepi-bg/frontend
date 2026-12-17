import { useSession } from 'next-auth/react'

import { featureEnabledForSession, Features } from 'common/util/featureFlag'
import {
  useIssuePaymentToken,
  useCreateIrisCheckout,
  IrisCreateCustomerDto,
} from 'service/irisPayment'

export function usePaymentSession() {
  const { data: session } = useSession()
  const enabled = featureEnabledForSession(Features.IRISPAY, session)

  const issueTokenMutation = useIssuePaymentToken()
  const createCheckoutMutation = useCreateIrisCheckout()

  // The API requires a fresh single-use token (payment_jwt cookie, 5 min TTL)
  // before it will create an IRIS checkout, so always issue one right before.
  const createPaymentSession = async (data: IrisCreateCustomerDto) => {
    if (!enabled) throw new Error('Payment session disabled')
    await issueTokenMutation.mutateAsync()
    return createCheckoutMutation.mutateAsync(data)
  }

  return { createPaymentSession }
}
