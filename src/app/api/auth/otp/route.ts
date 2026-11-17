import { NextRequest, NextResponse } from 'next/server';
import { sendVerificationOtp, verifyOtpCode } from '@/lib/auth-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, channel, email, target, code } = body;

    if (!email || !target || (channel !== 'EMAIL' && channel !== 'PHONE')) {
      return NextResponse.json(
        { error: 'Please provide valid email, target, and channel (EMAIL or PHONE).' },
        { status: 400 }
      );
    }

    if (action === 'SEND') {
      const otp = sendVerificationOtp({
        email,
        target,
        channel,
      });

      return NextResponse.json({
        sent: true,
        channel: otp.channel,
        target: otp.target,
        expiresAt: otp.expiresAt,
        demoOtpCode: otp.code,
        message:
          channel === 'EMAIL'
            ? `6-digit verification code sent to ${otp.target}`
            : `6-digit SMS/WhatsApp verification code dispatched to ${otp.target}`,
      });
    }

    if (action === 'VERIFY') {
      if (!code) {
        return NextResponse.json(
          { error: 'Please enter the 6-digit verification code.' },
          { status: 400 }
        );
      }

      const result = verifyOtpCode({
        email,
        target,
        channel,
        code: String(code),
      });

      if (!result.verified || !result.user) {
        return NextResponse.json(
          { verified: false, error: result.error || 'Verification failed' },
          { status: 400 }
        );
      }

      return NextResponse.json({
        verified: true,
        user: result.user,
      });
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'OTP verification error';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
