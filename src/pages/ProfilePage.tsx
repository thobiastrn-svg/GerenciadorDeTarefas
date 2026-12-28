import { useState } from 'react'

import { useAuth } from '../context/AuthContext'
import { useHouse } from '../hooks/useHouse'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
import { usePushNotifications } from '../hooks/usePushNotifications'
import { supabase } from '../lib/supabase'

export function ProfilePage() {
  const { user } = useAuth()
  const { member, houseName, inviteCode, notificationHour, updateNotificationHour, leaveHouse } = useHouse()
  const install = useInstallPrompt()
  const push = usePushNotifications(member?.id ?? null)
  const [copied, setCopied] = useState(false)
  const [testingPush, setTestingPush] = useState(false)
  const [testPushResult, setTestPushResult] = useState<string | null>(null)
  const [savingHour, setSavingHour] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [leaveError, setLeaveError] = useState<string | null>(null)

  const inviteLink = inviteCode ? `${window.location.origin}${import.meta.env.BASE_URL}entrar/${inviteCode}` : null

  async function copyCode() {
    if (!inviteCode) return
    await navigator.clipboard.writeText(inviteCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function shareInvite() {
    if (!inviteLink) return
    const text = `Entra na nossa família "${houseName}" no app de tarefas! Abre este link e já cai certinho: ${inviteLink}\n\nSe pedir o código, é: ${inviteCode}`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Convite para a família', text, url: inviteLink })
      } catch {
        // usuário cancelou o compartilhamento, sem problema
      }
      return
    }
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function deleteAccount() {
    setDeleting(true)
    setDeleteError(null)

    // getSession() renova o token se estiver perto de expirar, evitando
    // mandar um access_token velho/invalidado para a Edge Function.
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
    const accessToken = sessionData.session?.access_token
    if (sessionError || !accessToken) {
      setDeleteError('Sua sessão expirou. Recarregue a página, entre de novo e tente excluir a conta uma vez mais.')
      setDeleting(false)
      return
    }

    const { error } = await supabase.functions.invoke('delete-account', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (error) {
      setDeleteError(
        'Não foi possível excluir a conta agora. Recarregue a página, entre de novo e tente mais uma vez.',
      )
      setDeleting(false)
      return
    }
    await supabase.auth.signOut()
  }

  async function sendTestPush() {
    setTestingPush(true)
    setTestPushResult(null)
    const { data: sessionData } = await supabase.auth.getSession()
    const accessToken = sessionData.session?.access_token
    if (!accessToken) {
      setTestPushResult('Sua sessão expirou. Recarregue a página e tente de novo.')
      setTestingPush(false)
      return
    }
    const { data, error } = await supabase.functions.invoke('test-push', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (error) {
      setTestPushResult('Não foi possível enviar o teste agora. Tente de novo em instantes.')
    } else if (!data || (data.sent === 0 && data.failed === 0)) {
      setTestPushResult(
        'Nenhuma inscrição de notificação encontrada para este dispositivo. Desative e ative as notificações de novo abaixo.',
      )
    } else if (data.sent === 0 && data.failed > 0) {
      setTestPushResult('A inscrição deste dispositivo expirou. Desative e ative as notificações de novo abaixo.')
    } else {
      setTestPushResult('Notificação enviada! Se não aparecer em alguns segundos, confira as permissões de notificação do navegador/sistema.')
    }
    setTestingPush(false)
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl" style={{ fontFamily: 'var(--font-sans)', fontWeight: 650 }}>
        Perfil
      </h1>

      <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface-200 p-5 shadow-sm">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-500 text-sm font-semibold text-on-brand">
          {(member?.display_name ?? user?.email ?? '?').slice(0, 2).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{member?.display_name ?? 'Morador'}</p>
          <p className="truncate text-xs text-ink-muted">{user?.email}</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface-200 p-5 shadow-sm">
        <h2 className="text-sm font-semibold">Família: {houseName}</h2>
        <p className="text-sm text-ink-muted">
          Compartilhe o convite com quem mais mora na casa para que todos vejam as mesmas tarefas.
        </p>
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-surface-300 px-4 py-2 text-lg font-semibold tracking-widest text-ink">
            {inviteCode ?? '------'}
          </span>
          <button
            type="button"
            onClick={copyCode}
            className="rounded-md border border-border px-3 py-2 text-sm font-medium text-ink"
          >
            {copied ? 'Copiado!' : 'Copiar código'}
          </button>
        </div>
        <button
          type="button"
          onClick={shareInvite}
          className="self-start rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-on-brand"
        >
          Compartilhar convite
        </button>
        <p className="text-xs text-ink-muted">
          Quem abrir o link entra direto na família (criando conta se ainda não tiver).
        </p>

        {!showLeaveConfirm ? (
          <button
            type="button"
            onClick={() => setShowLeaveConfirm(true)}
            className="self-start text-sm font-medium text-negative-500"
          >
            Sair desta família
          </button>
        ) : (
          <div className="flex flex-col gap-3 rounded-md border border-negative-500/30 p-3">
            <p className="text-sm text-ink-muted">
              Você deixa de ver as tarefas e os moradores de "{houseName}". Sua conta continua ativa e você pode criar
              ou entrar em outra família depois.
            </p>
            {leaveError && <p className="text-sm text-negative-500">{leaveError}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowLeaveConfirm(false)
                  setLeaveError(null)
                }}
                className="flex-1 rounded-md border border-border py-2 text-sm"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={leaving}
                onClick={async () => {
                  setLeaving(true)
                  setLeaveError(null)
                  try {
                    await leaveHouse()
                    setShowLeaveConfirm(false)
                  } catch (err) {
                    setLeaveError(err instanceof Error ? err.message : 'Erro ao sair da família')
                  } finally {
                    setLeaving(false)
                  }
                }}
                className="flex-1 rounded-md bg-negative-500 py-2 text-sm font-semibold text-on-brand disabled:opacity-60"
              >
                {leaving ? 'Saindo...' : 'Sair'}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface-200 p-5 shadow-sm">
        <h2 className="text-sm font-semibold">Instalar o app</h2>
        {install.installed ? (
          <p className="text-sm text-ink-muted">O app já está instalado neste dispositivo.</p>
        ) : install.canPromptInstall ? (
          <>
            <p className="text-sm text-ink-muted">Instale para abrir direto da tela inicial, como um app nativo.</p>
            <button
              type="button"
              onClick={() => install.promptInstall()}
              className="self-start rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-on-brand"
            >
              Instalar app
            </button>
          </>
        ) : install.isIos ? (
          <p className="text-sm text-ink-muted">
            No Safari, toque em <strong>Compartilhar</strong> e depois em{' '}
            <strong>Adicionar à Tela de Início</strong>.
          </p>
        ) : (
          <p className="text-sm text-ink-muted">
            No menu do navegador, procure por <strong>Instalar app</strong> ou{' '}
            <strong>Adicionar à tela inicial</strong>.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface-200 p-5 shadow-sm">
        <h2 className="text-sm font-semibold">Notificações</h2>

        {notificationHour !== null && (
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="notification-hour" className="text-sm text-ink-muted">
              Horário do lembrete diário
            </label>
            <select
              id="notification-hour"
              value={notificationHour}
              disabled={savingHour}
              onChange={async (event) => {
                setSavingHour(true)
                try {
                  await updateNotificationHour(Number(event.target.value))
                } finally {
                  setSavingHour(false)
                }
              }}
              className="rounded-md border border-border bg-surface-200 px-3 py-2 text-sm"
            >
              {Array.from({ length: 24 }, (_, hour) => (
                <option key={hour} value={hour}>
                  {String(hour).padStart(2, '0')}:00
                </option>
              ))}
            </select>
          </div>
        )}
        <p className="-mt-1 text-xs text-ink-muted">
          Vale para todos os moradores da casa: quem tiver tarefa atrasada ou pra hoje recebe o lembrete nesse horário.
        </p>

        {!push.supported ? (
          <p className="text-sm text-ink-muted">Este navegador não suporta notificações push.</p>
        ) : push.subscribed ? (
          <>
            <p className="text-sm text-ink-muted">Notificações ativadas neste dispositivo.</p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={testingPush}
                onClick={sendTestPush}
                className="rounded-md border border-border px-4 py-2 text-sm font-medium text-ink disabled:opacity-60"
              >
                {testingPush ? 'Enviando...' : 'Enviar notificação de teste'}
              </button>
              <button
                type="button"
                onClick={() => {
                  push.unsubscribe()
                  setTestPushResult(null)
                }}
                className="rounded-md px-4 py-2 text-sm font-medium text-ink-muted"
              >
                Desativar
              </button>
            </div>
            {testPushResult && <p className="text-xs text-ink-muted">{testPushResult}</p>}
          </>
        ) : (
          <>
            <p className="text-sm text-ink-muted">Receba lembretes de tarefas atrasadas ou para hoje.</p>
            <button
              type="button"
              onClick={() => push.subscribe()}
              className="self-start rounded-md bg-brand-500 px-4 py-2 text-sm font-medium text-on-brand"
            >
              Ativar notificações
            </button>
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => supabase.auth.signOut()}
        className="rounded-md border border-border px-4 py-2 text-sm font-medium text-ink"
      >
        Sair
      </button>

      {!showDeleteConfirm ? (
        <button
          type="button"
          onClick={() => setShowDeleteConfirm(true)}
          className="self-start text-sm font-medium text-negative-500"
        >
          Excluir conta
        </button>
      ) : (
        <div className="flex flex-col gap-3 rounded-2xl border border-negative-500 bg-negative-100 p-5">
          <h2 className="text-sm font-semibold text-negative-500">Excluir conta</h2>
          <p className="text-sm text-ink-muted">
            Isso apaga sua conta e seu acesso ao app. Se você for o único morador da casa "{houseName}", a casa, as
            categorias e as tarefas dela são apagadas junto. Essa ação não pode ser desfeita.
          </p>
          <p className="text-sm text-ink-muted">
            Para confirmar, digite <strong>EXCLUIR</strong> abaixo.
          </p>
          <input
            value={deleteConfirmText}
            onChange={(event) => setDeleteConfirmText(event.target.value)}
            className="rounded-md border border-border px-3 py-2 text-sm outline-border-strong"
          />
          {deleteError && <p className="text-sm text-negative-500">{deleteError}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              disabled={deleteConfirmText !== 'EXCLUIR' || deleting}
              onClick={deleteAccount}
              className="flex-1 rounded-md bg-negative-500 px-4 py-2 text-sm font-semibold text-on-brand disabled:opacity-50"
            >
              {deleting ? 'Excluindo...' : 'Excluir definitivamente'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowDeleteConfirm(false)
                setDeleteConfirmText('')
                setDeleteError(null)
              }}
              className="rounded-md border border-border px-4 py-2 text-sm font-medium text-ink"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
