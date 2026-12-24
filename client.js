/* DSH group-chat browser half. This file is loaded directly by the DSH Client module loader. */
window.__ModuleLoader__.load({
  id: '@local/dsh-group-chat',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useRef, useCallback, useMemo } = React

    const API = '/api/group-chat'
    const NS = 'group-chat'
    const WINDOW_KEY = 'dsh-group-chat:window-v1'

    const zh = {
      'app.title': '对话群聊',
      'app.subtitle': '多个对话，一张群聊记录',
      'app.close': '关闭群聊',
      'app.loading': '正在读取群聊…',
      'app.loadError': '无法读取群聊：{error}',
      'app.retry': '重试',
      'app.reconnecting': '暂时连不上群聊服务，显示的是上次记录。{error}',
      'app.unread': '{count} 条新回复',
      'window.dragHint': '拖动标题栏移动',
      'window.minimize': '最小化群聊',
      'window.expand': '展开群聊',
      'window.close': '隐藏群聊窗口（草稿保留）',
      'window.resize': '拖动调整群聊窗口大小',
      'sidebar.groups': '群聊',
      'sidebar.newPlaceholder': '新群名称…',
      'sidebar.create': '新建群聊',
      'sidebar.empty': '还没有群聊',
      'sidebar.memberCount': '{count} 位成员',
      'sidebar.messageCount': '{count} 条消息',
      'welcome.title': '把多个对话拉进同一个群',
      'welcome.body': '在左侧新建群聊，再到右侧拉入已有对话或新建对话。每个成员保留自己的上下文和模型，每条群消息只会唤醒被 @ 的成员。',
      'welcome.tipOne': '你发任务时 @ 谁，谁才会收到。',
      'welcome.tipTwo': '模型发言时也要 @ 对象；回复你用 @user。',
      'welcome.tipThree': '成员自己可以新建对话并把它拉进群。',
      'header.members': '成员 {count}',
      'header.rename': '重命名',
      'header.delete': '删除群聊',
      'header.deleteConfirm': '再点一次确认删除',
      'header.autoRemaining': '自动对话余量 {value}',
      'header.autoHelp': '只有模型唤醒其他模型时才会消耗；你再次发言会恢复。点击可设置每轮余量（最少 5，可设为无限）。',
      'budget.title': '设置自动对话余量',
      'budget.hint': '每收到你的一条消息会恢复为该额度；只有模型 @ 到其他模型时才会消耗。最少 5，可设为无限。',
      'budget.label': '每轮余量',
      'budget.placeholder': '∞',
      'budget.save': '保存',
      'budget.saving': '保存中…',
      'budget.cancel': '取消',
      'budget.invalid': '请输入至少 5 的整数，或留空表示无限。',
      'budget.saved': '自动对话余量已更新',
      'budget.unlimitedHint': '留空表示无限',
      'budget.unlimitedButton': '∞ 无限',
      'header.cancel': '取消',
      'header.renamePlaceholder': '群名',
      'header.save': '保存',
      'header.memberPanel': '管理成员',
      'members.title': '成员',
      'members.hint': '被 @ 的成员才会收到下一次转交',
      'members.existingTab': '拉入已有对话',
      'members.newTab': '新建对话',
      'members.selectSession': '选择一个对话…',
      'members.noAvailable': '当前没有其他可以拉入的对话',
      'members.aliasLabel': '群内名字',
      'members.aliasPlaceholder': '如 alice，不含空格',
      'members.invite': '拉入群聊',
      'members.createAndAdd': '新建并拉入',
      'members.titleHint': '名字仅限文字、数字、_、-，最长 24 个字符，不能叫 user',
      'members.newHint': '新对话使用当前默认工作目录和默认模型，加入后可在这里改模型。',
      'members.empty': '这个群还没有成员。先拉入或新建一个对话。',
      'members.open': '打开对话',
      'members.configure': '配置模型',
      'members.remove': '移出',
      'members.removeConfirm': '确认移出？',
      'members.createdByAgent': '由群内对话创建',
      'members.modelUnset': '使用默认模型',
      'members.running': '运行中',
      'members.idle': '空闲',
      'members.cancel': '取消',
      'members.saveModel': '保存模型',
      'members.saving': '保存中…',
      'members.provider': '提供商',
      'members.model': '模型',
      'members.effort': '推理强度',
      'members.defaultEffort': '默认',
      'members.modelSaved': '模型已更新，只影响这个对话',
      'members.closePanel': '收起成员面板',
      'members.none': '未配置',
      'members.pickAliasFirst': '请先填写群内名字。',
      'members.pickSessionFirst': '请先选择一个已有对话。',
      'members.chooseGroupFirst': '请先新建或选择一个群聊。',
      'members.added': '已把对话拉进群聊',
      'members.removed': '已移出群聊；原对话仍然保留',
      'members.catalogUnavailable': '模型目录暂时不可用，无法修改模型：{error}',
      'chat.emptyTitle': '开始群聊',
      'chat.emptyBody': '在下方用 @成员名 分派任务，只有被 @ 的成员会收到并回复。需要模型回复你时，让它用 @user。',
      'chat.placeholder': '输入消息，用 @成员名 点名…',
      'chat.send': '发送',
      'chat.sending': '发送中…',
      'chat.mention': '点名',
      'chat.you': '你',
      'chat.system': '系统',
      'chat.enterHint': 'Enter 发送 · Shift+Enter 换行',
      'chat.needMention': '还没有点名成员：输入 @成员名 才能唤醒对话',
      'chat.willWake': '将唤醒 {names}',
      'chat.onlyUserHint': '只 @user 不会唤醒其他模型',
      'chat.memberRequired': '给对话发消息时，请 @ 至少一个成员',
      'chat.tooLong': '单条消息不能超过 16000 个字符',
      'chat.delivered': '消息已发送。',
      'chat.woken': '已转交：{names}',
      'chat.failed': '转交失败：{names}',
      'chat.suppressed': '自动对话余量已用完，未唤醒：{names}',
      'chat.onlyUser': '没有点名其他对话，只记录了这条消息。',
      'chat.historyTrimmed': '仅显示最近 {shown} 条，共 {total} 条；更早的群消息仍保存在本机。',
      'chat.historyHint': '已显示 {shown} / {total} 条',
      'chat.loadOlder': '加载更早消息',
      'chat.loadingOlder': '正在加载…',
      'chat.errorPrefix': '操作失败：{error}',
      'chat.dismiss': '关闭提示',
      'group.created': '群聊已创建',
      'group.deleted': '群聊已删除；原对话仍然保留',
      'group.renamed': '群名已更新',
      'group.named': '请先给群起个名字。',
      'group.renameEmpty': '群名不能为空。',
      'footer.note': '仅保存在本机 · 只有 @ 才会唤醒',
      'common.noTitle': '未命名对话',
      'common.you': '@user',
    }

    const en = {
      'app.title': 'Conversation group chat',
      'app.subtitle': 'Many conversations, one shared room',
      'app.close': 'Close group chat',
      'app.loading': 'Loading group chats…',
      'app.loadError': 'Could not load group chats: {error}',
      'app.retry': 'Retry',
      'app.reconnecting': 'The group-chat service is temporarily unreachable. Showing the last transcript. {error}',
      'app.unread': '{count} new replies',
      'window.dragHint': 'Drag to move',
      'window.minimize': 'Minimize group chat',
      'window.expand': 'Expand group chat',
      'window.close': 'Hide group-chat window (draft kept)',
      'window.resize': 'Drag to resize the group-chat window',
      'sidebar.groups': 'Rooms',
      'sidebar.newPlaceholder': 'New room name…',
      'sidebar.create': 'Create room',
      'sidebar.empty': 'No rooms yet',
      'sidebar.memberCount': '{count} members',
      'sidebar.messageCount': '{count} messages',
      'welcome.title': 'Bring conversations into one room',
      'welcome.body': 'Create a room on the left, then add an existing conversation or create a new one on the right. Every member keeps its own context and model, and each message wakes only the @mentioned members.',
      'welcome.tipOne': '@mention exactly who should receive your task.',
      'welcome.tipTwo': 'Agents also @mention their recipients; use @user to reply to you.',
      'welcome.tipThree': 'Agents can create a new conversation and add it to their room.',
      'header.members': 'Members {count}',
      'header.rename': 'Rename',
      'header.delete': 'Delete room',
      'header.deleteConfirm': 'Click again to delete',
      'header.autoRemaining': 'Auto-reply allowance {value}',
      'header.autoHelp': 'Spent only when an agent wakes other agents; your next post restores it. Click to set the per-round allowance (at least 5, or unlimited).',
      'budget.title': 'Set auto-reply allowance',
      'budget.hint': 'Each new message from you restores this allowance. It is spent only when one agent @mentions another. Minimum 5; leave empty for unlimited.',
      'budget.label': 'Per-round allowance',
      'budget.placeholder': '∞',
      'budget.save': 'Save',
      'budget.saving': 'Saving…',
      'budget.cancel': 'Cancel',
      'budget.invalid': 'Enter a whole number of at least 5, or leave empty for unlimited.',
      'budget.saved': 'Auto-reply allowance updated',
      'budget.unlimitedHint': 'Leave empty for unlimited',
      'budget.unlimitedButton': '∞ Unlimited',
      'header.cancel': 'Cancel',
      'header.renamePlaceholder': 'Room name',
      'header.save': 'Save',
      'header.memberPanel': 'Manage members',
      'members.title': 'Members',
      'members.hint': 'Only @mentioned members receive the next turn',
      'members.existingTab': 'Existing conversation',
      'members.newTab': 'New conversation',
      'members.selectSession': 'Choose a conversation…',
      'members.noAvailable': 'No other conversation is available to add',
      'members.aliasLabel': 'Group alias',
      'members.aliasPlaceholder': 'e.g. alice, no spaces',
      'members.invite': 'Add to room',
      'members.createAndAdd': 'Create and add',
      'members.titleHint': 'Aliases allow letters, numbers, _ and -, up to 24 characters. “user” is reserved.',
      'members.newHint': 'A new conversation uses the default working directory and model. You can change its model here after adding it.',
      'members.empty': 'This room has no members yet. Add or create a conversation first.',
      'members.open': 'Open conversation',
      'members.configure': 'Configure model',
      'members.remove': 'Remove',
      'members.removeConfirm': 'Confirm removal?',
      'members.createdByAgent': 'Created by a conversation',
      'members.modelUnset': 'Default model',
      'members.running': 'Working',
      'members.idle': 'Idle',
      'members.cancel': 'Cancel',
      'members.saveModel': 'Save model',
      'members.saving': 'Saving…',
      'members.provider': 'Provider',
      'members.model': 'Model',
      'members.effort': 'Reasoning effort',
      'members.defaultEffort': 'Default',
      'members.modelSaved': 'Model updated for this conversation only',
      'members.closePanel': 'Close members panel',
      'members.none': 'Not configured',
      'members.pickAliasFirst': 'Enter a group alias first.',
      'members.pickSessionFirst': 'Choose an existing conversation first.',
      'members.chooseGroupFirst': 'Create or select a room first.',
      'members.added': 'Conversation added to the room',
      'members.removed': 'Member removed; the original conversation is still available',
      'members.catalogUnavailable': 'The model catalog is unavailable, so models cannot be changed: {error}',
      'chat.emptyTitle': 'Start the conversation',
      'chat.emptyBody': 'Use @alias below to give a task to a member. Only @mentioned members receive and answer it. Tell agents to reply to you with @user.',
      'chat.placeholder': 'Write a message and @mention who should receive it…',
      'chat.send': 'Send',
      'chat.sending': 'Sending…',
      'chat.mention': 'Mention',
      'chat.you': 'You',
      'chat.system': 'System',
      'chat.enterHint': 'Enter to send · Shift+Enter for a new line',
      'chat.needMention': 'No member mentioned yet: type @alias to wake a conversation',
      'chat.willWake': 'Will wake {names}',
      'chat.onlyUserHint': '@user alone does not wake another model',
      'chat.memberRequired': 'Mention at least one member to send a message to a conversation',
      'chat.tooLong': 'A single message cannot exceed 16,000 characters',
      'chat.delivered': 'Message sent.',
      'chat.woken': 'Delivered to: {names}',
      'chat.failed': 'Delivery failed: {names}',
      'chat.suppressed': 'Auto-reply allowance is spent; not woken: {names}',
      'chat.onlyUser': 'No other conversation was mentioned; the message was recorded only.',
      'chat.historyTrimmed': 'Showing the newest {shown} of {total} messages. Older room messages remain stored locally.',
      'chat.historyHint': 'Showing {shown} of {total} messages',
      'chat.loadOlder': 'Load older messages',
      'chat.loadingOlder': 'Loading…',
      'chat.errorPrefix': 'Action failed: {error}',
      'chat.dismiss': 'Dismiss message',
      'group.created': 'Room created',
      'group.deleted': 'Room deleted; its conversations remain',
      'group.renamed': 'Room renamed',
      'group.named': 'Enter a room name first.',
      'group.renameEmpty': 'The room name cannot be empty.',
      'footer.note': 'Stored locally · Only @mentions wake a conversation',
      'common.noTitle': 'Untitled conversation',
      'common.you': '@user',
    }

    const DICTS = { zh, en }

    const STYLES = `
      .gc-launcher {
        position: relative; display: flex; align-items: center; gap: 8px; width: calc(100% + 4px); height: 42px;
        margin: 0 -2px; padding: 0 10px 0 8px; border: none; border-radius: 12px;
        background: transparent; color: var(--dsw-alias-label-primary); font-family: inherit;
        font-size: 14px; cursor: pointer; overflow: hidden; text-align: left;
      }
      .gc-launcher:hover, .gc-launcher[data-active="true"] {
        background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
      }
      .gc-launcher.rail { justify-content: center; width: 36px; height: 36px; margin: 0; padding: 0; border-radius: 50%; }
      .gc-launcher-dot {
        position: absolute; top: 5px; right: 5px; width: 8px; height: 8px; border-radius: 50%;
        background: var(--dsw-alias-brand-primary); box-shadow: 0 0 0 2px var(--dsw-alias-bg-layer-1);
      }
      .gc-launcher-badge {
        display: inline-flex; align-items: center; justify-content: center; flex: none; min-width: 18px; height: 18px;
        margin-left: auto; padding: 0 5px; border-radius: 999px; background: var(--dsw-alias-brand-primary);
        color: var(--dsw-alias-bg-base); font-size: 10px; font-weight: 700; line-height: 1;
      }
      .gc-launcher-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .gc-launcher:focus-visible, .gc-dialog button:focus-visible, .gc-dialog input:focus-visible,
      .gc-dialog select:focus-visible, .gc-dialog textarea:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px;
      }
      .gc-layer {
        position: fixed; inset: 0; z-index: 4000; pointer-events: none; font-family: inherit;
      }
      .gc-layer *, .gc-layer *::before, .gc-layer *::after { box-sizing: border-box; }
      .gc-dialog {
        position: absolute; display: flex; flex-direction: column; pointer-events: auto;
        overflow: hidden; border: 1px solid var(--dsw-alias-border-l2); border-radius: 18px;
        background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary);
        box-shadow: var(--dsw-elevation-prominent); font-size: 14px; line-height: 1.5;
        animation: gc-enter .16s ease-out;
      }
      .gc-titlebar {
        display: flex; align-items: center; gap: 7px; flex: none; height: 39px; padding: 0 7px 0 12px;
        border-bottom: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-secondary); user-select: none; touch-action: none; cursor: grab;
      }
      .gc-titlebar[data-dragging="true"] { cursor: grabbing; }
      .gc-titlebar-title { display: flex; align-items: center; gap: 7px; color: var(--dsw-alias-label-primary); font-weight: 600; font-size: 12px; white-space: nowrap; }
      .gc-titlebar-hint { color: var(--dsw-alias-label-secondary); font-size: 10px; white-space: nowrap; opacity: .86; }
      .gc-titlebar-spacer { flex: 1; min-width: 4px; }
      .gc-window-btn {
        display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; flex: none;
        padding: 0; border: none; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer;
      }
      .gc-window-btn:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 9%, transparent); color: var(--dsw-alias-label-primary); }
      .gc-window-btn.close:hover { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
      .gc-body { display: flex; flex: 1; min-width: 0; min-height: 0; overflow: hidden; }
      .gc-resize-handle {
        position: absolute; right: 2px; bottom: 2px; z-index: 20; display: flex; align-items: flex-end; justify-content: flex-end;
        width: 20px; height: 20px; padding: 3px; color: var(--dsw-alias-label-secondary); cursor: nwse-resize; touch-action: none; opacity: .72;
      }
      .gc-minibar {
        position: fixed; right: 20px; bottom: 20px; z-index: 4000; display: flex; align-items: center; gap: 3px; padding: 3px;
        pointer-events: auto; border: 1px solid var(--dsw-alias-border-l2); border-radius: 999px;
        background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); box-shadow: var(--dsw-elevation-prominent);
        font-family: inherit; animation: gc-enter .14s ease-out;
      }
      .gc-minibar, .gc-minibar * { box-sizing: border-box; }
      .gc-minibar-expand {
        display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 9px; border: none; border-radius: 999px;
        background: transparent; color: var(--dsw-alias-label-primary); cursor: pointer; font-size: 12px; font-weight: 600; white-space: nowrap;
      }
      .gc-minibar-expand:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent); color: var(--dsw-alias-brand-primary); }
      .gc-minibar-expand svg { color: var(--dsw-alias-brand-primary); }
      .gc-minibar-close { width: 27px; height: 27px; }
      .gc-minibar button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
      @keyframes gc-enter { from { opacity: 0; transform: scale(.985); } to { opacity: 1; transform: scale(1); } }
      @keyframes gc-spin { to { transform: rotate(360deg); } }
      @keyframes gc-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }
      .gc-dialog button, .gc-dialog input, .gc-dialog select, .gc-dialog textarea { font: inherit; }
      .gc-dialog button { color: inherit; }
      .gc-dialog button:disabled, .gc-dialog select:disabled { opacity: .48; cursor: not-allowed; }
      .gc-side {
        flex: none; width: 214px; min-width: 0; display: flex; flex-direction: column;
        border-right: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2);
      }
      .gc-brand { display: flex; align-items: center; gap: 10px; padding: 18px 14px 12px; }
      .gc-brand-icon {
        display: inline-flex; align-items: center; justify-content: center; flex: none; width: 34px; height: 34px;
        border-radius: 11px; color: var(--dsw-alias-brand-primary);
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--dsw-alias-bg-layer-1));
      }
      .gc-brand-title { margin: 0; font-size: 15px; font-weight: 650; letter-spacing: .01em; }
      .gc-brand-subtitle { margin: 1px 0 0; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.4; }
      .gc-side-label { padding: 6px 14px 5px; font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-secondary); letter-spacing: .06em; }
      .gc-groups { flex: 1; min-height: 0; overflow: auto; padding: 0 8px 8px; }
      .gc-group-empty { padding: 18px 8px; color: var(--dsw-alias-label-secondary); font-size: 12px; text-align: center; }
      .gc-group-item {
        display: block; width: 100%; padding: 9px 10px; margin: 2px 0; border: 1px solid transparent;
        border-radius: 10px; background: transparent; cursor: pointer; text-align: left;
      }
      .gc-group-item:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent); }
      .gc-group-item[data-active="true"] {
        border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, transparent);
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
      }
      .gc-group-name { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 550; }
      .gc-group-meta { display: flex; gap: 7px; margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 11px; white-space: nowrap; }
      .gc-new-group { display: flex; flex-direction: column; gap: 7px; padding: 10px 10px 12px; border-top: 1px solid var(--dsw-alias-border-l1); }
      .gc-main { position: relative; display: flex; flex: 1; min-width: 0; min-height: 0; background: var(--dsw-alias-bg-layer-1); }
      .gc-chat { display: flex; flex: 1; flex-direction: column; min-width: 0; min-height: 0; }
      .gc-header { display: flex; align-items: center; gap: 10px; flex: none; min-height: 66px; padding: 11px 15px; border-bottom: 1px solid var(--dsw-alias-border-l1); }
      .gc-title-wrap { flex: 1; min-width: 0; }
      .gc-room-title { margin: 0; font-size: 17px; line-height: 1.3; font-weight: 650; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .gc-room-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 10px; margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .gc-budget {
        display: inline-flex; align-items: center; gap: 4px; padding: 1px 7px; border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 999px; background: transparent; color: inherit; font: inherit; line-height: inherit; cursor: pointer; white-space: nowrap;
      }
      .gc-budget:hover { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, transparent); }
      .gc-budget[data-active="true"] { color: var(--dsw-alias-brand-primary); border-color: var(--dsw-alias-brand-primary); }
      .gc-budget[data-empty="true"] { color: var(--dsw-alias-state-warn-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 36%, transparent); }
      .gc-budget-editor {
        flex: none; display: flex; flex-direction: column; gap: 7px; margin: 8px 12px 0; padding: 10px 12px;
        border: 1px solid var(--dsw-alias-border-l2); border-radius: 11px; background: var(--dsw-alias-bg-layer-2);
      }
      .gc-budget-editor-title { margin: 0; font-size: 12px; font-weight: 650; color: var(--dsw-alias-label-primary); }
      .gc-budget-editor-hint { margin: 0; font-size: 11px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
      .gc-budget-form { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; }
      .gc-budget-label { font-size: 11px; color: var(--dsw-alias-label-secondary); }
      .gc-budget-input { width: 88px; font-variant-numeric: tabular-nums; }
      .gc-budget-unlimited { border-style: dashed; }
      .gc-budget-unlimited[data-active="true"] { border-color: var(--dsw-alias-brand-primary); color: var(--dsw-alias-brand-primary); }
      .gc-budget-error { margin: 0; font-size: 11px; color: var(--dsw-alias-state-error-primary); }
      .gc-header-actions { display: flex; flex: none; align-items: center; gap: 3px; }
      .gc-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 30px; padding: 5px 10px;
        border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary); cursor: pointer; white-space: nowrap; font-size: 12px; line-height: 18px;
      }
      .gc-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, var(--dsw-alias-bg-layer-1)); }
      .gc-btn.primary { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); font-weight: 600; }
      .gc-btn.primary:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 88%, var(--dsw-alias-label-primary)); }
      .gc-btn.ghost { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary); }
      .gc-btn.ghost:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); color: var(--dsw-alias-label-primary); }
      .gc-btn.danger { color: var(--dsw-alias-state-error-primary); }
      .gc-btn.danger.solid { background: var(--dsw-alias-state-error-primary); border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-bg-base); }
      .gc-btn.tiny { min-height: 26px; padding: 3px 7px; font-size: 11px; border-radius: 7px; }
      .gc-icon-btn {
        display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; flex: none;
        border: none; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer;
      }
      .gc-icon-btn:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); color: var(--dsw-alias-label-primary); }
      .gc-input, .gc-select, .gc-textarea {
        min-width: 0; border: 1px solid var(--dsw-alias-border-l2); border-radius: 9px;
        background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); padding: 7px 9px;
        font-size: 12px; line-height: 1.45;
      }
      .gc-input::placeholder, .gc-textarea::placeholder { color: var(--dsw-alias-label-secondary); opacity: .9; }
      .gc-select { width: 100%; cursor: pointer; }
      .gc-rename { display: flex; flex: 1; min-width: 0; align-items: center; gap: 5px; }
      .gc-rename .gc-input { flex: 1; font-size: 14px; }
      .gc-rename-row { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; }
      .gc-notice {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; margin: 8px 12px 0;
        padding: 7px 10px; border-radius: 9px; font-size: 12px;
        color: var(--dsw-alias-state-warn-primary);
        background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 11%, transparent);
        border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 27%, transparent);
      }
      .gc-notice.error { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 26%, transparent); }
      .gc-toast {
        position: absolute; left: 50%; bottom: 18px; transform: translateX(-50%); z-index: 30; max-width: min(640px, calc(100% - 36px));
        padding: 8px 13px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px;
        background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); font-size: 12px;
        box-shadow: var(--dsw-elevation-prominent); text-align: center;
      }
      .gc-messages { flex: 1; min-height: 0; overflow: auto; padding: 16px 18px 12px; }
      .gc-welcome { max-width: 520px; margin: 34px auto 0; text-align: center; }
      .gc-welcome-mark { display: inline-flex; align-items: center; justify-content: center; width: 58px; height: 58px; margin-bottom: 12px; border-radius: 18px; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 13%, transparent); }
      .gc-welcome h3 { margin: 0 0 7px; font-size: 20px; font-weight: 650; }
      .gc-welcome p { margin: 0 auto; max-width: 470px; color: var(--dsw-alias-label-secondary); line-height: 1.8; }
      .gc-welcome-tips { display: grid; gap: 6px; margin-top: 18px; text-align: left; font-size: 12px; }
      .gc-welcome-tip { display: flex; align-items: flex-start; gap: 8px; padding: 7px 11px; border-radius: 9px; background: var(--dsw-alias-bg-layer-2); }
      .gc-welcome-tip b { flex: none; color: var(--dsw-alias-brand-primary); font-variant-numeric: tabular-nums; }
      .gc-chat-empty { max-width: 430px; margin: 42px auto 0; text-align: center; color: var(--dsw-alias-label-secondary); }
      .gc-chat-empty h3 { margin: 0 0 6px; color: var(--dsw-alias-label-primary); font-size: 17px; }
      .gc-chat-empty p { margin: 0; line-height: 1.75; font-size: 13px; }
      .gc-message { display: flex; gap: 8px; margin: 0 0 12px; }
      .gc-message.user { justify-content: flex-end; }
      .gc-message-body { min-width: 0; max-width: min(84%, 650px); }
      .gc-message.user .gc-message-body { display: flex; flex-direction: column; align-items: flex-end; }
      .gc-message-meta { display: flex; align-items: center; gap: 6px; margin: 0 3px 3px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.35; }
      .gc-message-author { font-weight: 600; color: var(--dsw-alias-label-primary); }
      .gc-message.agent .gc-message-author { color: var(--dsw-alias-brand-primary); }
      .gc-bubble {
        display: inline-block; max-width: 100%; padding: 8px 11px; border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 13px; background: var(--dsw-alias-bg-layer-2); white-space: pre-wrap; overflow-wrap: anywhere;
        line-height: 1.62; font-size: 13px;
      }
      .gc-message.user .gc-bubble {
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, var(--dsw-alias-bg-layer-1));
        border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 27%, transparent);
        border-bottom-right-radius: 5px;
      }
      .gc-message.agent .gc-bubble { border-bottom-left-radius: 5px; }
      .gc-mention { color: var(--dsw-alias-brand-primary); font-weight: 600; }
      .gc-system-message { margin: 0 auto 12px; max-width: 86%; padding: 4px 9px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.65; white-space: pre-wrap; overflow-wrap: anywhere; }
      .gc-history { display: flex; flex-direction: column; align-items: center; gap: 5px; margin: 4px 0 14px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .gc-avatar {
        display: inline-flex; align-items: center; justify-content: center; flex: none; width: 29px; height: 29px;
        border-radius: 10px; color: var(--dsw-alias-brand-primary); font-size: 12px; font-weight: 650;
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, var(--dsw-alias-bg-layer-2));
      }
      .gc-avatar.small { width: 25px; height: 25px; border-radius: 8px; font-size: 11px; }
      .gc-composer { flex: none; padding: 8px 14px 11px; border-top: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
      .gc-mentions { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; margin: 0 0 7px; }
      .gc-mentions-label { color: var(--dsw-alias-label-secondary); font-size: 11px; margin-right: 1px; }
      .gc-mention-chip {
        display: inline-flex; align-items: center; max-width: 170px; padding: 2px 7px; border-radius: 6px; border: 1px solid var(--dsw-alias-border-l1);
        background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); cursor: pointer; font-size: 11px;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .gc-mention-chip:hover { color: var(--dsw-alias-brand-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, transparent); }
      .gc-input-frame { display: flex; align-items: flex-end; gap: 8px; padding: 6px 6px 6px 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 13px; background: var(--dsw-alias-bg-layer-2); }
      .gc-input-frame:focus-within { border-color: var(--dsw-alias-brand-primary); }
      .gc-textarea { flex: 1; width: 100%; min-height: 38px; max-height: 126px; resize: none; padding: 6px 0; border: none; border-radius: 0; outline: none !important; background: transparent; font-size: 13px; line-height: 1.55; overflow-y: auto; }
      .gc-send { flex: none; width: 34px; height: 34px; padding: 0; border: none; border-radius: 10px; background: var(--dsw-alias-brand-primary); color: var(--dsw-alias-bg-base); cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }
      .gc-send:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 86%, var(--dsw-alias-label-primary)); }
      .gc-composer-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 19px; margin-top: 5px; color: var(--dsw-alias-label-secondary); font-size: 11px; }
      .gc-composer-warning { color: var(--dsw-alias-state-warn-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .gc-composer-warning.ready { color: var(--dsw-alias-brand-primary); }
      .gc-members {
        display: flex; flex: none; flex-direction: column; width: 301px; min-width: 0; min-height: 0;
        border-left: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2);
      }
      .gc-members-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; padding: 15px 13px 9px; }
      .gc-members-title { margin: 0; font-size: 14px; font-weight: 650; }
      .gc-members-hint { margin: 3px 0 0; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 1.5; }
      .gc-members-scroll { flex: 1; min-height: 0; overflow: auto; padding: 0 10px 14px; }
      .gc-member-list { display: flex; flex-direction: column; gap: 6px; margin-bottom: 10px; }
      .gc-member-card { padding: 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); }
      .gc-member-top { display: flex; align-items: flex-start; gap: 7px; min-width: 0; }
      .gc-member-who { flex: 1; min-width: 0; }
      .gc-member-alias { display: flex; align-items: center; gap: 6px; font-weight: 600; font-size: 12px; min-width: 0; }
      .gc-member-alias-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .gc-status-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; background: var(--dsw-alias-state-idle-primary); }
      .gc-status-dot.running { background: var(--dsw-alias-state-success-primary); animation: gc-pulse 1.4s ease-in-out infinite; }
      .gc-member-sub { margin-top: 1px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .gc-member-model { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 8px; margin-top: 6px; color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
      .gc-model-pill { display: inline-block; max-width: 100%; padding: 1px 6px; border-radius: 5px; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .gc-state-label { color: var(--dsw-alias-label-secondary); }
      .gc-state-label.running { color: var(--dsw-alias-state-success-primary); }
      .gc-member-actions { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 7px; }
      .gc-model-editor { display: grid; gap: 6px; margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--dsw-alias-border-l2); }
      .gc-field { display: grid; gap: 3px; min-width: 0; }
      .gc-field-label { color: var(--dsw-alias-label-secondary); font-size: 10.5px; }
      .gc-field .gc-select, .gc-field .gc-input { font-size: 11px; padding: 5px 7px; }
      .gc-model-editor-actions { display: flex; gap: 5px; margin-top: 2px; }
      .gc-add-box { padding: 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 11px; background: var(--dsw-alias-bg-layer-1); margin-bottom: 10px; }
      .gc-tabs { display: flex; gap: 3px; padding: 3px; margin-bottom: 8px; border-radius: 8px; background: var(--dsw-alias-bg-layer-2); }
      .gc-tab { flex: 1; padding: 5px 4px; border: none; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 11px; cursor: pointer; white-space: nowrap; }
      .gc-tab[data-active="true"] { background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); box-shadow: 0 0 0 1px var(--dsw-alias-border-l1); font-weight: 600; }
      .gc-add-form { display: grid; gap: 6px; }
      .gc-add-hint { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 10.5px; line-height: 1.55; }
      .gc-empty-members { padding: 14px 4px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.65; }
      .gc-members-notice { display: none; margin: 0 10px 8px; }
      .gc-footer-note { flex: none; padding: 8px 10px 10px; color: var(--dsw-alias-label-secondary); font-size: 10px; text-align: center; opacity: .82; }
      .gc-spinner { display: inline-block; width: 14px; height: 14px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: gc-spin .8s linear infinite; }
      .gc-loading { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 40px 20px; color: var(--dsw-alias-label-secondary); }
      .gc-load-error { padding: 36px 24px; text-align: center; color: var(--dsw-alias-state-error-primary); }
      .gc-load-error .gc-btn { margin-top: 12px; }
      .gc-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
      .gc-dialog[data-layout="compact"] { border-radius: 14px; }
      .gc-dialog[data-layout="compact"] .gc-body { flex-direction: column; }
      .gc-dialog[data-layout="compact"] .gc-titlebar-hint { display: none; }
      .gc-dialog[data-layout="compact"] .gc-side { width: 100%; height: auto; max-height: 138px; flex-direction: row; align-items: stretch; border-right: none; border-bottom: 1px solid var(--dsw-alias-border-l1); }
      .gc-dialog[data-layout="compact"] .gc-brand { flex: none; padding: 10px; }
      .gc-dialog[data-layout="compact"] .gc-brand-subtitle,
      .gc-dialog[data-layout="compact"] .gc-side-label { display: none; }
      .gc-dialog[data-layout="compact"] .gc-groups { flex: 1; display: flex; align-items: center; overflow-x: auto; overflow-y: hidden; padding: 5px; }
      .gc-dialog[data-layout="compact"] .gc-group-item { flex: none; width: auto; max-width: 150px; margin: 2px; }
      .gc-dialog[data-layout="compact"] .gc-new-group { flex: none; width: 148px; padding: 7px; border-top: none; border-left: 1px solid var(--dsw-alias-border-l1); }
      .gc-dialog[data-layout="compact"] .gc-main { flex: 1; min-height: 0; }
      .gc-dialog[data-layout="compact"] .gc-members { position: absolute; z-index: 8; top: 0; right: 0; bottom: 0; width: min(320px, 92%); border-left: 1px solid var(--dsw-alias-border-l2); box-shadow: var(--dsw-elevation-prominent); }
      .gc-dialog[data-layout="compact"] .gc-members-notice { display: flex; }
      .gc-dialog[data-layout="compact"] .gc-header { padding: 9px 10px; }
      .gc-dialog[data-layout="compact"] .gc-messages { padding: 12px 10px 8px; }
      .gc-dialog[data-layout="compact"] .gc-message-body { max-width: 89%; }
      @media (prefers-reduced-motion: reduce) {
        .gc-dialog, .gc-status-dot.running, .gc-spinner { animation: none; }
      }
    `

    function translate(lang, key, vars) {
      let text = (DICTS[lang] && DICTS[lang][key]) || en[key] || key
      if (vars) {
        for (const name of Object.keys(vars)) text = text.replaceAll(`{${name}}`, String(vars[name]))
      }
      return text
    }

    function cx(...parts) {
      return parts.filter(Boolean).join(' ')
    }

    function createOpenStore(initial = false) {
      let value = initial
      const listeners = new Set()
      return {
        get: () => value,
        subscribe(listener) {
          listeners.add(listener)
          return () => listeners.delete(listener)
        },
        set(next) {
          if (next === value) return
          value = next
          for (const listener of [...listeners]) listener()
        },
      }
    }

    function defaultWindowBox() {
      const width = typeof window === 'undefined' ? 1280 : window.innerWidth
      const height = typeof window === 'undefined' ? 800 : window.innerHeight
      const compact = width <= 980
      const w = compact ? Math.max(280, width - 12) : Math.min(980, Math.max(360, width - 24))
      const h = compact ? Math.max(300, height - 12) : Math.min(700, Math.max(320, height - 72))
      const x = compact ? Math.max(0, Math.round((width - w) / 2)) : Math.max(0, width - w - 18)
      const y = compact ? Math.max(0, Math.round((height - h) / 2)) : Math.max(0, height - h - 18)
      return { x, y, w, h }
    }

    function clampWindowBox(box) {
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      const minWidth = Math.min(360, Math.max(280, viewportWidth - 12))
      const minHeight = Math.min(360, Math.max(220, viewportHeight - 12))
      const maxWidth = Math.max(minWidth, viewportWidth - 12)
      const maxHeight = Math.max(minHeight, viewportHeight - 12)
      const w = Math.min(Math.max(Number(box.w) || minWidth, minWidth), maxWidth)
      const h = Math.min(Math.max(Number(box.h) || minHeight, minHeight), maxHeight)
      const x = Math.min(Math.max(Number(box.x) || 0, 0), Math.max(0, viewportWidth - w))
      const y = Math.min(Math.max(Number(box.y) || 0, 0), Math.max(0, viewportHeight - h))
      return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) }
    }

    function readWindowBox() {
      try {
        const stored = JSON.parse(window.localStorage.getItem(WINDOW_KEY) || 'null')
        if (stored && ['x', 'y', 'w', 'h'].every(key => Number.isFinite(stored[key]))) return clampWindowBox(stored)
      } catch { /* a fresh in-memory position is used */ }
      return clampWindowBox(defaultWindowBox())
    }

    function useLocale(ctx) {
      return React.useSyncExternalStore(
        listener => ctx.locale.subscribe(listener),
        () => ctx.locale.getSnapshot(),
      )
    }

    function localeOf(ctx) {
      const snapshot = ctx.locale.getSnapshot()
      return String(snapshot.active || '').toLowerCase().startsWith('zh') ? 'zh' : 'en'
    }

    function safeJson(response) {
      return response.json().catch(() => ({}))
    }

    async function fetchState() {
      const response = await fetch(`${API}/state`, { credentials: 'same-origin', cache: 'no-store' })
      const data = await safeJson(response)
      if (!response.ok || data.ok === false) throw new Error(data.error || `HTTP ${response.status}`)
      return data
    }

    async function performAction(body) {
      const response = await fetch(`${API}/action`, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json', 'X-DSH-Group-Chat': '1' },
        body: JSON.stringify(body),
      })
      const data = await safeJson(response)
      if (!response.ok || data.ok === false) throw new Error(data.error || `HTTP ${response.status}`)
      return data
    }

    async function fetchHistory(groupId, before) {
      const query = new URLSearchParams({ group_id: groupId, limit: '200' })
      if (before) query.set('before', before)
      const response = await fetch(`${API}/history?${query.toString()}`, { credentials: 'same-origin', cache: 'no-store' })
      const data = await safeJson(response)
      if (!response.ok || data.ok === false) throw new Error(data.error || `HTTP ${response.status}`)
      return data
    }

    function mergeMessageCache(cache, snapshot) {
      let changed = false
      const next = { ...cache }
      for (const group of snapshot.groups || []) {
        const existing = next[group.id]
        if (!existing) {
          if (group.messages.length > 0) {
            next[group.id] = group.messages
            changed = true
          }
          continue
        }
        const seen = new Set(existing.map(message => message.id))
        const missing = group.messages.filter(message => !seen.has(message.id))
        if (missing.length > 0) {
          next[group.id] = [...existing, ...missing]
          changed = true
        }
      }
      return changed ? next : cache
    }

    function GroupGlyph({ size = 20 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M4 6.3A2.8 2.8 0 0 1 6.8 3.5h10.4A2.8 2.8 0 0 1 20 6.3v6.9a2.8 2.8 0 0 1-2.8 2.8h-3.7l-3.2 3.4a.7.7 0 0 1-1.2-.48V16H6.8A2.8 2.8 0 0 1 4 13.2V6.3Z' }),
        h('circle', { cx: 8.3, cy: 10.1, r: 1, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 12, cy: 10.1, r: 1, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 15.7, cy: 10.1, r: 1, fill: 'currentColor', stroke: 'none' }),
      )
    }

    function CloseGlyph({ size = 17 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', 'aria-hidden': true },
        h('path', { d: 'm5 5 10 10M15 5 5 15' }),
      )
    }

    function PlusGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', 'aria-hidden': true },
        h('path', { d: 'M10 4.5v11M4.5 10h11' }),
      )
    }

    function SendGlyph({ size = 17 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M3.4 10 16.4 3.7l-3.5 12.6-3-5-6.5-1.3Z' }),
        h('path', { d: 'm9.9 11.3 6.5-7.6' }),
      )
    }

    function MinimizeGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', 'aria-hidden': true },
        h('path', { d: 'M4.5 10h11' }),
      )
    }

    function ResizeGlyph({ size = 14 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 16 16', fill: 'currentColor', 'aria-hidden': true },
        h('circle', { cx: 13, cy: 13, r: 1.15 }),
        h('circle', { cx: 9, cy: 13, r: 1.15 }),
        h('circle', { cx: 13, cy: 9, r: 1.15 }),
        h('circle', { cx: 5, cy: 13, r: 1.15 }),
        h('circle', { cx: 9, cy: 9, r: 1.15 }),
        h('circle', { cx: 13, cy: 5, r: 1.15 }),
      )
    }

    function UsersGlyph({ size = 16 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('circle', { cx: 7.3, cy: 7.1, r: 2.3 }),
        h('path', { d: 'M3.1 16c.3-2.5 1.8-4 4.2-4s3.9 1.5 4.2 4' }),
        h('path', { d: 'M13.2 5.3a2.1 2.1 0 0 1 0 3.9M14.1 12.3c1.6.3 2.5 1.5 2.8 3.2' }),
      )
    }

    function TrashGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M4 6h12M8 3.5h4M6 6l.7 10h6.6L14 6M8.5 9v4.2M11.5 9v4.2' }),
      )
    }

    function PencilGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'm4 16 .7-3.2L13.8 3.7l3 3L7.7 15.8 4 16ZM12.1 5.4l3 3' }),
      )
    }

    function ExternalGlyph({ size = 15 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M11 4h5v5M16 4l-7.2 7.2M8.6 4.5H5.4A1.4 1.4 0 0 0 4 5.9v8.7A1.4 1.4 0 0 0 5.4 16h8.7a1.4 1.4 0 0 0 1.4-1.4v-3.2' }),
      )
    }

    function Avatar({ alias }) {
      const letter = Array.from(String(alias || '?'))[0] || '?'
      return h('span', { className: 'gc-avatar small', 'aria-hidden': true }, letter.toUpperCase())
    }

    function aliasFromTitle(title) {
      let result = ''
      for (const ch of String(title || '')) {
        if (/[\p{L}\p{N}_-]/u.test(ch)) result += ch
        if (result.length >= 18) break
      }
      return result.toLowerCase() === 'user' ? '' : result
    }

    function modelInfoFor(catalog, selection) {
      if (!selection || !catalog) return null
      const provider = (catalog.groups || []).find(group => group.id === selection.provider)
      const model = provider?.models?.find(item => item.id === selection.model)
      return provider && model ? { provider, model } : null
    }

    function modelLabel(catalog, selection, fallback) {
      if (!selection) return fallback
      const info = modelInfoFor(catalog, selection)
      if (!info) return `${selection.provider}/${selection.model}`
      return `${info.model.name || info.model.id}`
    }

    function effortLabel(catalog, selection) {
      if (!selection?.reasoningEffort) return ''
      const info = modelInfoFor(catalog, selection)
      return info?.model?.reasoning?.efforts?.find(effort => effort.id === selection.reasoningEffort)?.name || selection.reasoningEffort
    }

    function escapeRegExp(value) {
      return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    }

    function RichText({ text, aliases }) {
      const names = [...new Set([...(aliases || []), 'user'])].filter(Boolean).sort((a, b) => b.length - a.length)
      if (names.length === 0) return text
      let pattern
      try {
        pattern = new RegExp(`@(${names.map(escapeRegExp).join('|')})(?=$|[^\\p{L}\\p{N}_-])`, 'giu')
      } catch {
        return text
      }
      const parts = []
      let cursor = 0
      let match
      let index = 0
      while ((match = pattern.exec(text)) !== null) {
        if (match.index > cursor) parts.push(text.slice(cursor, match.index))
        parts.push(h('span', { className: 'gc-mention', key: `m${index}` }, match[0]))
        cursor = match.index + match[0].length
        index += 1
      }
      if (cursor < text.length) parts.push(text.slice(cursor))
      return parts
    }

    function extractMentionKeys(text, group) {
      if (!group) return { members: [], hasUser: false }
      const names = [...group.members.map(member => member.alias), 'user'].map(alias => ({ alias, key: alias.toLowerCase() })).sort((a, b) => b.alias.length - a.alias.length)
      const found = new Set()
      const word = /[\p{L}\p{N}_-]/u
      for (let index = 0; index < text.length; index += 1) {
        if (text[index] !== '@') continue
        if (index > 0 && word.test(text[index - 1])) continue
        const rest = text.slice(index + 1)
        for (const candidate of names) {
          if (rest.slice(0, candidate.alias.length).toLowerCase() !== candidate.key) continue
          const next = rest[candidate.alias.length]
          if (next !== undefined && word.test(next)) continue
          found.add(candidate.key)
          index += candidate.alias.length
          break
        }
      }
      return { members: group.members.filter(member => found.has(member.alias.toLowerCase())).map(member => member.alias), hasUser: found.has('user') }
    }

    function formatClock(at, lang) {
      try {
        return new Date(at).toLocaleTimeString(lang === 'zh' ? 'zh-CN' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
      } catch {
        return ''
      }
    }

    function GroupLauncher({ wide, openStore, expandStore, unreadStore, activity, ctx }) {
      const locale = useLocale(ctx)
      const lang = String(locale.active || '').toLowerCase().startsWith('zh') ? 'zh' : 'en'
      const open = React.useSyncExternalStore(openStore.subscribe, openStore.get)
      const unread = React.useSyncExternalStore(unreadStore.subscribe, unreadStore.get)
      const label = translate(lang, 'app.title')
      const unreadCount = unread.count || 0
      const decoratedLabel = unreadCount > 0 ? `${label} — ${translate(lang, 'app.unread', { count: unreadCount })}` : label
      useEffect(() => {
        if (open) return undefined
        let cancelled = false
        let timer
        const tick = async () => {
          try { await activity.poll() } catch { /* keep the badge at its last quiet value */ }
          if (!cancelled) timer = window.setTimeout(tick, 3000)
        }
        tick()
        return () => {
          cancelled = true
          window.clearTimeout(timer)
        }
      }, [open, activity])
      return h('button', {
        type: 'button',
        className: cx('gc-launcher', !wide && 'rail'),
        'data-active': open ? 'true' : 'false',
        'aria-label': decoratedLabel,
        'aria-haspopup': 'dialog',
        title: decoratedLabel,
        onClick: () => {
          if (openStore.get()) expandStore?.set(expandStore.get() + 1)
          else openStore.set(true)
        },
      },
      h(GroupGlyph, { size: 19 }),
      wide ? h('span', { className: 'gc-launcher-label' }, label) : null,
      wide && unreadCount > 0 ? h('span', { className: 'gc-launcher-badge', 'aria-hidden': true }, unreadCount > 99 ? '99+' : String(unreadCount)) : null,
      !wide && unreadCount > 0 ? h('span', { className: 'gc-launcher-dot', 'aria-hidden': true }) : null,
      )
    }

    function ModelEditor({ member, catalog, lang, pending, onSave, onCancel }) {
      const t = (key, vars) => translate(lang, key, vars)
      const groups = catalog?.groups || []
      const initialProvider = member.model?.provider || catalog?.default?.provider || groups[0]?.id || ''
      const providerGroup = groups.find(group => group.id === initialProvider) || groups[0]
      const [provider, setProvider] = useState(initialProvider)
      const [model, setModel] = useState(member.model?.model || providerGroup?.models?.[0]?.id || '')
      const [effort, setEffort] = useState(member.model?.reasoningEffort || '')
      const currentProvider = groups.find(group => group.id === provider) || providerGroup
      const currentModel = currentProvider?.models?.find(item => item.id === model) || currentProvider?.models?.[0]
      const efforts = currentModel?.reasoning?.efforts || []
      const working = pending === 'set_model'
      const changeProvider = event => {
        const next = event.target.value
        const nextGroup = groups.find(group => group.id === next)
        setProvider(next)
        setModel(nextGroup?.models?.[0]?.id || '')
        setEffort('')
      }
      const changeModel = event => {
        setModel(event.target.value)
        setEffort('')
      }
      const save = event => {
        event.preventDefault()
        if (!currentProvider || !currentModel) return
        const selection = { provider: currentProvider.id, model: currentModel.id }
        if (effort && efforts.some(item => item.id === effort)) selection.reasoningEffort = effort
        onSave(selection)
      }
      if (groups.length === 0) {
        return h('div', { className: 'gc-model-editor' },
          h('p', { className: 'gc-add-hint' }, t('members.catalogUnavailable', { error: '—' })),
          h('button', { type: 'button', className: 'gc-btn tiny', onClick: onCancel }, t('members.cancel')),
        )
      }
      return h('form', { className: 'gc-model-editor', onSubmit: save },
        h('label', { className: 'gc-field' },
          h('span', { className: 'gc-field-label' }, t('members.provider')),
          h('select', { className: 'gc-select', value: currentProvider?.id || '', onChange: changeProvider, disabled: working },
            groups.map(group => h('option', { key: group.id, value: group.id }, group.name || group.id)),
          ),
        ),
        h('label', { className: 'gc-field' },
          h('span', { className: 'gc-field-label' }, t('members.model')),
          h('select', { className: 'gc-select', value: currentModel?.id || '', onChange: changeModel, disabled: working },
            (currentProvider?.models || []).map(item => h('option', { key: item.id, value: item.id }, item.name || item.id)),
          ),
        ),
        efforts.length > 0 ? h('label', { className: 'gc-field' },
          h('span', { className: 'gc-field-label' }, t('members.effort')),
          h('select', { className: 'gc-select', value: effort, onChange: event => setEffort(event.target.value), disabled: working },
            h('option', { value: '' }, t('members.defaultEffort')),
            efforts.map(item => h('option', { key: item.id, value: item.id }, item.name || item.id)),
          ),
        ) : null,
        h('div', { className: 'gc-model-editor-actions' },
          h('button', { type: 'submit', className: 'gc-btn tiny primary', disabled: working || !currentModel }, working ? t('members.saving') : t('members.saveModel')),
          h('button', { type: 'button', className: 'gc-btn tiny ghost', disabled: working, onClick: onCancel }, t('members.cancel')),
        ),
      )
    }

    function GroupChatDialog({ ctx, close, activity, expandSignal = 0 }) {
      const locale = useLocale(ctx)
      const lang = String(locale.active || '').toLowerCase().startsWith('zh') ? 'zh' : 'en'
      const t = useCallback((key, vars) => translate(lang, key, vars), [lang])
      const [snapshot, setSnapshot] = useState(null)
      const [loaded, setLoaded] = useState(false)
      const [loadError, setLoadError] = useState(null)
      const [actionError, setActionError] = useState(null)
      const [toast, setToast] = useState(null)
      const [pending, setPending] = useState(null)
      const [activeId, setActiveId] = useState(null)
      const [newGroupName, setNewGroupName] = useState('')
      const [drafts, setDrafts] = useState(() => {
        try {
          const parsed = JSON.parse(window.sessionStorage.getItem('dsh-group-chat:drafts') || '{}')
          return parsed && typeof parsed === 'object' ? parsed : {}
        } catch {
          return {}
        }
      })
      const [messageCache, setMessageCache] = useState({})
      const [loadingOlder, setLoadingOlder] = useState(false)
      const [renaming, setRenaming] = useState(false)
      const [renameValue, setRenameValue] = useState('')
      const [confirmDelete, setConfirmDelete] = useState(false)
      const [editingMemberId, setEditingMemberId] = useState(null)
      const [confirmRemoveId, setConfirmRemoveId] = useState(null)
      const [isCompact, setIsCompact] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 980px)').matches)
      const [membersOpen, setMembersOpen] = useState(() => typeof window === 'undefined' || !window.matchMedia('(max-width: 980px)').matches)
      const [addTab, setAddTab] = useState('existing')
      const [existingSessionId, setExistingSessionId] = useState('')
      const [existingAlias, setExistingAlias] = useState('')
      const [newAlias, setNewAlias] = useState('')
      const [budgetEditing, setBudgetEditing] = useState(false)
      const [budgetDraft, setBudgetDraft] = useState('')
      const [budgetError, setBudgetError] = useState(null)
      const [windowBox, setWindowBoxState] = useState(readWindowBox)
      const [dragging, setDragging] = useState(false)
      const [minimized, setMinimized] = useState(false)
      const compactLayout = isCompact || windowBox.w < 900
      const seqRef = useRef(0)
      const aliveRef = useRef(true)
      const messagesRef = useRef(null)
      const textareaRef = useRef(null)
      const budgetInputRef = useRef(null)
      const budgetButtonRef = useRef(null)
      const dialogRef = useRef(null)
      const membersRef = useRef(null)
      const membersButtonRef = useRef(null)
      const windowBoxRef = useRef(windowBox)
      const dragRef = useRef(null)
      const minibarRef = useRef(null)
      const pendingRef = useRef(null)
      const lastScrollKeyRef = useRef('')
      const stickToBottomRef = useRef(true)
      const setWindowBox = useCallback(value => {
        const next = typeof value === 'function' ? value(windowBoxRef.current) : value
        windowBoxRef.current = next
        setWindowBoxState(next)
      }, [])

      const refresh = useCallback(async () => {
        const seq = ++seqRef.current
        try {
          const next = await fetchState()
          if (!aliveRef.current || seq !== seqRef.current) return
          setSnapshot(next)
          setMessageCache(previous => mergeMessageCache(previous, next))
          activity?.markSeen?.(next)
          setLoadError(null)
        } catch (error) {
          if (aliveRef.current && seq === seqRef.current) setLoadError(error instanceof Error ? error.message : String(error))
        } finally {
          if (aliveRef.current) setLoaded(true)
        }
      }, [activity])

      useEffect(() => {
        aliveRef.current = true
        refresh()
        const timer = setInterval(refresh, 1200)
        return () => {
          aliveRef.current = false
          clearInterval(timer)
        }
      }, [refresh])

      useEffect(() => {
        if (!toast) return undefined
        const timer = setTimeout(() => { if (aliveRef.current) setToast(null) }, 4200)
        return () => clearTimeout(timer)
      }, [toast])

      useEffect(() => {
        try {
          if (Object.keys(drafts).length > 0) window.sessionStorage.setItem('dsh-group-chat:drafts', JSON.stringify(drafts))
          else window.sessionStorage.removeItem('dsh-group-chat:drafts')
        } catch { /* drafts remain available for this mounted dialog */ }
      }, [drafts])

      useEffect(() => {
        const media = window.matchMedia('(max-width: 980px)')
        const onChange = event => {
          setIsCompact(event.matches)
          if (event.matches) setMembersOpen(false)
        }
        media.addEventListener('change', onChange)
        return () => media.removeEventListener('change', onChange)
      }, [])

      useEffect(() => {
        if (compactLayout) setMembersOpen(false)
      }, [compactLayout])

      useEffect(() => {
        if (expandSignal > 0) setMinimized(false)
      }, [expandSignal])

      useEffect(() => {
        const onResize = () => setWindowBox(current => clampWindowBox(current))
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
      }, [setWindowBox])

      useEffect(() => {
        if (!snapshot) return
        if (activeId === null || !snapshot.groups.some(group => group.id === activeId)) {
          setActiveId(snapshot.groups[0]?.id ?? null)
        }
      }, [snapshot, activeId])

      const groups = snapshot?.groups || []
      const active = groups.find(group => group.id === activeId) || null
      const catalog = snapshot?.catalog || null
      const draft = active ? (drafts[active.id] || '') : ''
      const setDraft = useCallback(value => {
        if (activeId === null) return
        setDrafts(previous => {
          const next = typeof value === 'function' ? value(previous[activeId] || '') : value
          const updated = { ...previous }
          if (next) updated[activeId] = next
          else delete updated[activeId]
          return updated
        })
      }, [activeId])
      useEffect(() => {
        const node = textareaRef.current
        if (!node) return
        node.style.height = 'auto'
        node.style.height = `${Math.min(126, Math.max(38, node.scrollHeight))}px`
      }, [draft, activeId, membersOpen, compactLayout, minimized])
      const availableSessions = useMemo(() => {
        if (!snapshot) return []
        const taken = new Set((active?.members || []).map(member => member.sessionId))
        return (snapshot.sessions || []).filter(session => !taken.has(session.sessionId))
      }, [snapshot, active])

      useEffect(() => {
        setRenaming(false)
        setRenameValue('')
        setConfirmDelete(false)
        setEditingMemberId(null)
        setConfirmRemoveId(null)
        setExistingSessionId('')
        setExistingAlias('')
        setNewAlias('')
        setBudgetEditing(false)
        setBudgetDraft('')
        setBudgetError(null)
        setActionError(null)
        lastScrollKeyRef.current = ''
        stickToBottomRef.current = true
      }, [activeId])

      useEffect(() => {
        if (!editingMemberId) return
        if (!active?.members?.some(member => member.id === editingMemberId)) setEditingMemberId(null)
      }, [active, editingMemberId])

      useEffect(() => {
        if (minimized) {
          lastScrollKeyRef.current = ''
          return
        }
        const last = active?.messages?.[active.messages.length - 1]
        const key = `${active?.id || ''}:${last?.id || ''}`
        if (!active || key === lastScrollKeyRef.current) return
        lastScrollKeyRef.current = key
        const node = messagesRef.current
        if (node && stickToBottomRef.current) node.scrollTop = node.scrollHeight
      }, [active, minimized])

      const onMessagesScroll = event => {
        const node = event.currentTarget
        stickToBottomRef.current = node.scrollHeight - node.scrollTop - node.clientHeight < 72
      }

      const act = useCallback(async (type, payload, successMessage) => {
        if (pendingRef.current !== null) return null
        pendingRef.current = type
        setPending(type)
        setActionError(null)
        try {
          const result = await performAction({ type, ...payload })
          if (aliveRef.current) {
            await refresh()
            if (successMessage) setToast({ id: Date.now(), text: successMessage })
          }
          return result
        } catch (error) {
          if (aliveRef.current) setActionError(t('chat.errorPrefix', { error: error instanceof Error ? error.message : String(error) }))
          return null
        } finally {
          pendingRef.current = null
          if (aliveRef.current) setPending(null)
        }
      }, [refresh, t])

      useEffect(() => {
        const previousFocus = document.activeElement
        const frame = window.requestAnimationFrame(() => dialogRef.current?.focus())
        return () => {
          window.cancelAnimationFrame(frame)
          if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus()
        }
      }, [])

      useEffect(() => {
        if (minimized) {
          const frame = window.requestAnimationFrame(() => minibarRef.current?.focus())
          return () => window.cancelAnimationFrame(frame)
        }
        const frame = window.requestAnimationFrame(() => dialogRef.current?.focus())
        return () => window.cancelAnimationFrame(frame)
      }, [minimized])

      useEffect(() => {
        const onKeyDown = event => {
          const origin = event.target
          const inPlugin = origin instanceof Node && (dialogRef.current?.contains(origin) === true || minibarRef.current?.contains(origin) === true)
          if (!inPlugin) return
          if (event.key === 'Escape') {
            event.preventDefault()
            if (editingMemberId) setEditingMemberId(null)
            else if (renaming) setRenaming(false)
            else if (confirmDelete) setConfirmDelete(false)
            else if (budgetEditing) {
              setBudgetEditing(false)
              setBudgetError(null)
              window.requestAnimationFrame(() => budgetButtonRef.current?.focus())
            }
            else if (compactLayout && membersOpen) {
              setMembersOpen(false)
              window.requestAnimationFrame(() => membersButtonRef.current?.focus())
            } else close()
          }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
      }, [close, editingMemberId, renaming, confirmDelete, budgetEditing, compactLayout, membersOpen])

      const beginWindowPointer = (mode, event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return
        if (mode === 'move' && event.target?.closest?.('button, input, select, textarea, a')) return
        event.preventDefault()
        const start = windowBoxRef.current
        dragRef.current = {
          mode, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, startBox: { ...start },
        }
        try { event.currentTarget.setPointerCapture(event.pointerId) } catch { /* pointer capture is an enhancement */ }
        setDragging(true)
      }

      const moveWindowPointer = event => {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return
        const dx = event.clientX - drag.startX
        const dy = event.clientY - drag.startY
        if (drag.mode === 'move') {
          setWindowBox({
            x: Math.min(Math.max(0, drag.startBox.x + dx), Math.max(0, window.innerWidth - drag.startBox.w)),
            y: Math.min(Math.max(0, drag.startBox.y + dy), Math.max(0, window.innerHeight - drag.startBox.h)),
            w: drag.startBox.w,
            h: drag.startBox.h,
          })
          return
        }
        const viewportWidth = window.innerWidth
        const viewportHeight = window.innerHeight
        const minWidth = Math.min(360, Math.max(280, viewportWidth - 12))
        const minHeight = Math.min(360, Math.max(220, viewportHeight - 12))
        setWindowBox({
          ...drag.startBox,
          w: Math.min(Math.max(drag.startBox.w + dx, minWidth), Math.max(minWidth, viewportWidth - drag.startBox.x)),
          h: Math.min(Math.max(drag.startBox.h + dy, minHeight), Math.max(minHeight, viewportHeight - drag.startBox.y)),
        })
      }

      const endWindowPointer = event => {
        if (!dragRef.current) return
        dragRef.current = null
        setDragging(false)
        try { event.currentTarget.releasePointerCapture?.(event.pointerId) } catch { /* already released */ }
        try { window.localStorage.setItem(WINDOW_KEY, JSON.stringify(windowBoxRef.current)) } catch { /* position lasts for this open window */ }
      }

      const createGroup = async event => {
        event.preventDefault()
        if (!newGroupName.trim()) {
          setActionError(t('group.named'))
          return
        }
        const result = await act('create_group', { name: newGroupName.trim() }, t('group.created'))
        if (result) {
          setNewGroupName('')
          setActiveId(result.group.id)
        }
      }

      const toggleBudgetEditor = () => {
        if (!active) return
        if (budgetEditing) {
          setBudgetEditing(false)
          setBudgetError(null)
          window.requestAnimationFrame(() => budgetButtonRef.current?.focus())
          return
        }
        setBudgetDraft(active.autoLimit === null ? '' : String(active.autoLimit))
        setBudgetError(null)
        setBudgetEditing(true)
        window.requestAnimationFrame(() => budgetInputRef.current?.focus())
      }

      const saveBudget = async event => {
        event.preventDefault()
        if (!active) return
        const raw = budgetDraft.trim()
        let limit = null
        if (raw !== '') {
          if (!/^\d+$/.test(raw)) {
            setBudgetError(t('budget.invalid'))
            return
          }
          limit = Number(raw)
          if (!Number.isSafeInteger(limit) || limit < 5) {
            setBudgetError(t('budget.invalid'))
            return
          }
        }
        setBudgetError(null)
        const result = await act('set_auto_limit', { group_id: active.id, limit }, t('budget.saved'))
        if (result) {
          setBudgetEditing(false)
          window.requestAnimationFrame(() => budgetButtonRef.current?.focus())
        }
      }

      const saveRename = async event => {
        event.preventDefault()
        if (!active || !renameValue.trim()) {
          setActionError(t('group.renameEmpty'))
          return
        }
        const result = await act('rename_group', { group_id: active.id, name: renameValue.trim() }, t('group.renamed'))
        if (result) setRenaming(false)
      }

      const deleteRoom = async () => {
        if (!active) return
        if (!confirmDelete) {
          setConfirmDelete(true)
          return
        }
        const result = await act('delete_group', { group_id: active.id }, t('group.deleted'))
        if (result) setConfirmDelete(false)
      }

      const chooseExisting = event => {
        const id = event.target.value
        setExistingSessionId(id)
        const summary = availableSessions.find(item => item.sessionId === id)
        if (summary) setExistingAlias(aliasFromTitle(summary.title))
      }

      const addExisting = async event => {
        event.preventDefault()
        if (!active) return
        if (!existingSessionId) { setActionError(t('members.pickSessionFirst')); return }
        if (!existingAlias.trim()) { setActionError(t('members.pickAliasFirst')); return }
        const result = await act('add_existing', { group_id: active.id, session_id: existingSessionId, alias: existingAlias.trim() }, t('members.added'))
        if (result) {
          setExistingSessionId('')
          setExistingAlias('')
        }
      }

      const addNew = async event => {
        event.preventDefault()
        if (!active) return
        if (!newAlias.trim()) { setActionError(t('members.pickAliasFirst')); return }
        const result = await act('add_new', { group_id: active.id, alias: newAlias.trim() }, t('members.added'))
        if (result) setNewAlias('')
      }

      const removeMember = async member => {
        if (!active) return
        if (confirmRemoveId !== member.id) {
          setConfirmRemoveId(member.id)
          return
        }
        const result = await act('remove_member', { group_id: active.id, member_id: member.id }, t('members.removed'))
        if (result) setConfirmRemoveId(null)
      }

      const saveModel = async (member, selection) => {
        if (!active) return
        const result = await act('set_model', { group_id: active.id, member_id: member.id, selection }, t('members.modelSaved'))
        if (result) setEditingMemberId(null)
      }

      const insertMention = alias => {
        const node = textareaRef.current
        const current = node ? node.value : draft
        const start = node && typeof node.selectionStart === 'number' ? node.selectionStart : current.length
        const end = node && typeof node.selectionEnd === 'number' ? node.selectionEnd : start
        const before = current.slice(0, start)
        const after = current.slice(end)
        const insertion = `${before && !/\s$/.test(before) ? ' ' : ''}@${alias}${after && !/^[\s.,!?;:，。！？；：]/u.test(after) ? ' ' : ''}`
        setDraft(`${before}${insertion}${after}`)
        const caret = start + insertion.length
        window.requestAnimationFrame(() => {
          const next = textareaRef.current
          if (!next) return
          next.focus()
          next.setSelectionRange(caret, caret)
        })
      }

      const submitMessage = async () => {
        if (!active || !draft.trim() || pending !== null || draft.length > 16000) return
        const mentions = extractMentionKeys(draft, active)
        if (mentions.members.length === 0) {
          setActionError(t('chat.memberRequired'))
          return
        }
        const text = draft
        stickToBottomRef.current = true
        const result = await act('send_message', { group_id: active.id, text })
        if (!result) return
        setDraft('')
        const parts = [t('chat.delivered')]
        if (result.woken?.length) parts.push(t('chat.woken', { names: result.woken.map(name => `@${name}`).join(' ') }))
        if (result.failed?.length) parts.push(t('chat.failed', { names: result.failed.map(name => `@${name}`).join(' ') }))
        if (result.suppressed?.length) parts.push(t('chat.suppressed', { names: result.suppressed.map(name => `@${name}`).join(' ') }))
        if (!result.woken?.length && !result.failed?.length && !result.suppressed?.length) parts.push(t('chat.onlyUser'))
        setToast({ id: Date.now(), text: parts.join(' ') })
        window.setTimeout(() => textareaRef.current?.focus(), 0)
      }

      const displayedMessages = active ? (messageCache[active.id] || active.messages) : []
      const hasOlderMessages = active ? displayedMessages.length < (active.messagesTotal ?? active.messages.length) : false

      const loadOlder = async () => {
        if (!active || loadingOlder) return
        const groupId = active.id
        const before = displayedMessages[0]?.id
        const node = messagesRef.current
        const previousHeight = node ? node.scrollHeight : 0
        const previousTop = node ? node.scrollTop : 0
        setLoadingOlder(true)
        setActionError(null)
        try {
          const page = await fetchHistory(groupId, before)
          if (!aliveRef.current) return
          stickToBottomRef.current = false
          setMessageCache(previous => {
            const current = previous[groupId] || displayedMessages
            const present = new Set(current.map(message => message.id))
            const older = (page.messages || []).filter(message => !present.has(message.id))
            if (older.length === 0) return previous
            return { ...previous, [groupId]: [...older, ...current] }
          })
          window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
            const next = messagesRef.current
            if (next) next.scrollTop = next.scrollHeight - previousHeight + previousTop
          }))
        } catch (error) {
          if (aliveRef.current) setActionError(t('chat.errorPrefix', { error: error instanceof Error ? error.message : String(error) }))
        } finally {
          if (aliveRef.current) setLoadingOlder(false)
        }
      }

      const onComposerKeyDown = event => {
        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent?.isComposing) {
          event.preventDefault()
          void submitMessage()
        }
      }

      const mentionState = extractMentionKeys(draft, active)
      const mentionNames = mentionState.members.map(alias => `@${alias}`)
      if (mentionState.hasUser) mentionNames.push('@user')

      let content
      if (!loaded) {
        content = h('div', { className: 'gc-loading' }, h('span', { className: 'gc-spinner', 'aria-hidden': true }), t('app.loading'))
      } else if (!snapshot) {
        content = h('div', { className: 'gc-load-error', role: 'alert' },
          h('div', null, t('app.loadError', { error: loadError || '—' })),
          h('button', { type: 'button', className: 'gc-btn', onClick: () => { setLoaded(false); void refresh() } }, t('app.retry')),
          h('div', { style: { marginTop: '14px' } }, h('button', { type: 'button', className: 'gc-btn ghost', onClick: close }, t('app.close'))),
        )
      } else {
        const sidebar = h('aside', { className: 'gc-side', 'aria-label': t('sidebar.groups') },
          h('div', { className: 'gc-brand' },
            h('span', { className: 'gc-brand-icon' }, h(GroupGlyph, { size: 21 })),
            h('div', null,
              h('h2', { className: 'gc-brand-title' }, t('app.title')),
              h('p', { className: 'gc-brand-subtitle' }, t('app.subtitle')),
            ),
          ),
          h('div', { className: 'gc-side-label' }, t('sidebar.groups')),
          h('div', { className: 'gc-groups' },
            groups.length === 0 ? h('div', { className: 'gc-group-empty' }, t('sidebar.empty')) : groups.map(group =>
              h('button', {
                key: group.id,
                type: 'button',
                className: 'gc-group-item',
                'data-active': group.id === activeId ? 'true' : 'false',
                'aria-current': group.id === activeId ? 'true' : undefined,
                onClick: () => setActiveId(group.id),
              },
              h('span', { className: 'gc-group-name' }, group.name),
              h('span', { className: 'gc-group-meta' },
                h('span', null, t('sidebar.memberCount', { count: group.members.length })),
                h('span', { 'aria-hidden': true }, '·'),
                h('span', null, t('sidebar.messageCount', { count: group.messagesTotal ?? group.messages.length })),
              ),
              ),
            ),
          ),
          h('form', { className: 'gc-new-group', onSubmit: createGroup },
            h('label', { className: 'gc-sr-only', htmlFor: 'gc-new-group-name' }, t('sidebar.newPlaceholder')),
            h('input', {
              id: 'gc-new-group-name', className: 'gc-input', value: newGroupName, maxLength: 60,
              placeholder: t('sidebar.newPlaceholder'), onChange: event => setNewGroupName(event.target.value),
              disabled: pending !== null,
            }),
            h('button', { type: 'submit', className: 'gc-btn primary', disabled: pending !== null || !newGroupName.trim() },
              h(PlusGlyph), t('sidebar.create')),
          ),
        )

        const notices = []
        if (loadError) notices.push(h('div', { key: 'connection', className: 'gc-notice', role: 'status' }, t('app.reconnecting', { error: loadError })))
        if (actionError) notices.push(h('div', { key: 'action', className: 'gc-notice error', role: 'alert' },
          h('span', null, actionError),
          h('button', { type: 'button', className: 'gc-icon-btn', style: { width: '22px', height: '22px' }, 'aria-label': t('chat.dismiss'), onClick: () => setActionError(null) }, h(CloseGlyph, { size: 13 })),
        ))

        let chatBody
        if (!active) {
          chatBody = h('div', { className: 'gc-messages' },
            h('div', { className: 'gc-welcome' },
              h('div', { className: 'gc-welcome-mark' }, h(GroupGlyph, { size: 30 })),
              h('h3', null, t('welcome.title')),
              h('p', null, t('welcome.body')),
              h('div', { className: 'gc-welcome-tips' },
                [t('welcome.tipOne'), t('welcome.tipTwo'), t('welcome.tipThree')].map((tip, index) =>
                  h('div', { className: 'gc-welcome-tip', key: String(index) }, h('b', null, String(index + 1).padStart(2, '0')), h('span', null, tip)),
                ),
              ),
            ),
          )
        } else {
          chatBody = h(React.Fragment, null,
            h('header', { className: 'gc-header' },
              renaming ? h('form', { className: 'gc-rename', onSubmit: saveRename },
                h('input', { className: 'gc-input', value: renameValue, maxLength: 60, autoFocus: true, 'aria-label': t('header.renamePlaceholder'), onChange: event => setRenameValue(event.target.value), disabled: pending !== null }),
                h('button', { type: 'submit', className: 'gc-btn tiny primary', disabled: pending !== null || !renameValue.trim() }, t('header.save')),
                h('button', { type: 'button', className: 'gc-btn tiny ghost', disabled: pending !== null, onClick: () => setRenaming(false) }, t('header.cancel')),
              ) : h('div', { className: 'gc-title-wrap' },
                h('h3', { className: 'gc-room-title', title: active.name }, active.name),
                h('div', { className: 'gc-room-meta' },
                  h('span', null, t('sidebar.memberCount', { count: active.members.length })),
                  h('span', { 'aria-hidden': true }, '·'),
                  h('span', null, t('sidebar.messageCount', { count: active.messagesTotal ?? active.messages.length })),
                  h('button', {
                    ref: budgetButtonRef,
                    type: 'button', className: 'gc-budget', 'data-empty': active.autoRemaining === 0 ? 'true' : 'false',
                    'data-active': budgetEditing ? 'true' : 'false', 'aria-expanded': budgetEditing ? 'true' : 'false',
                    'aria-controls': budgetEditing ? 'gc-budget-editor' : undefined,
                    title: t('header.autoHelp'), disabled: pending !== null, onClick: toggleBudgetEditor,
                  }, t('header.autoRemaining', { value: active.autoRemaining === null ? '∞' : `${active.autoRemaining}/${active.autoLimit}` })),
                ),
              ),
              !renaming ? h('div', { className: 'gc-header-actions' },
                h('button', { type: 'button', className: 'gc-btn ghost tiny', disabled: pending !== null, onClick: () => { setRenameValue(active.name); setConfirmDelete(false); setRenaming(true) }, title: t('header.rename') }, h(PencilGlyph), t('header.rename')),
                h('button', { type: 'button', className: cx('gc-btn tiny', confirmDelete ? 'danger solid' : 'ghost danger'), disabled: pending !== null, onClick: deleteRoom }, confirmDelete ? t('header.deleteConfirm') : t('header.delete')),
                h('button', {
                  ref: membersButtonRef, type: 'button', className: cx('gc-btn tiny', membersOpen ? 'primary' : 'ghost'), 'aria-expanded': membersOpen ? 'true' : 'false',
                  'aria-controls': 'gc-members-panel', onClick: () => setMembersOpen(value => !value), title: t('header.memberPanel'),
                }, h(UsersGlyph), t('header.members', { count: active.members.length })),
              ) : null,
            ),
            budgetEditing ? h('form', { id: 'gc-budget-editor', className: 'gc-budget-editor', noValidate: true, onSubmit: saveBudget },
              h('p', { className: 'gc-budget-editor-title' }, t('budget.title')),
              h('p', { className: 'gc-budget-editor-hint' }, t('budget.hint')),
              h('div', { className: 'gc-budget-form' },
                h('label', { className: 'gc-budget-label', htmlFor: 'gc-budget-input' }, t('budget.label')),
                h('input', {
                  id: 'gc-budget-input', ref: budgetInputRef, className: 'gc-input gc-budget-input', type: 'number', min: 5, step: 1, inputMode: 'numeric',
                  placeholder: t('budget.placeholder'), value: budgetDraft, disabled: pending !== null,
                  'aria-invalid': budgetError ? 'true' : 'false', 'aria-describedby': budgetError ? 'gc-budget-error' : undefined,
                  onChange: event => { setBudgetDraft(event.target.value); setBudgetError(null) },
                }),
                h('button', {
                  type: 'button', className: cx('gc-btn tiny gc-budget-unlimited'), 'data-active': budgetDraft.trim() === '' ? 'true' : 'false',
                  'aria-pressed': budgetDraft.trim() === '' ? 'true' : 'false',
                  disabled: pending !== null, title: t('budget.unlimitedHint'),
                  onClick: () => { setBudgetDraft(''); setBudgetError(null); budgetInputRef.current?.focus() },
                }, t('budget.unlimitedButton')),
                h('button', { type: 'submit', className: 'gc-btn tiny primary', disabled: pending !== null }, pending === 'set_auto_limit' ? t('budget.saving') : t('budget.save')),
                h('button', { type: 'button', className: 'gc-btn tiny ghost', disabled: pending !== null, onClick: toggleBudgetEditor }, t('budget.cancel')),
              ),
              budgetError ? h('p', { id: 'gc-budget-error', className: 'gc-budget-error', role: 'alert' }, budgetError) : null,
            ) : null,
            compactLayout && membersOpen ? null : notices,
            h('div', { className: 'gc-messages', ref: messagesRef, role: 'log', 'aria-live': 'polite', 'aria-label': active.name, onScroll: onMessagesScroll },
              h(React.Fragment, null,
                hasOlderMessages
                  ? h('div', { className: 'gc-history' },
                    h('button', { type: 'button', className: 'gc-btn tiny', disabled: loadingOlder, onClick: () => void loadOlder() },
                      loadingOlder ? h('span', { className: 'gc-spinner', 'aria-hidden': true, style: { width: '11px', height: '11px' } }) : null,
                      loadingOlder ? t('chat.loadingOlder') : t('chat.loadOlder'),
                    ),
                    h('span', null, t('chat.historyHint', { shown: displayedMessages.length, total: active.messagesTotal ?? active.messages.length })),
                  )
                  : null,
                displayedMessages.length === 0 ? h('div', { className: 'gc-chat-empty' },
                  h('h3', null, t('chat.emptyTitle')),
                  h('p', null, t('chat.emptyBody')),
                ) : displayedMessages.map(message => {
                  if (message.author.kind === 'system') {
                    return h('div', { className: 'gc-system-message', key: message.id }, message.text)
                  }
                  const isUser = message.author.kind === 'user'
                  const aliases = [...active.members.map(member => member.alias), ...(message.mentions || [])]
                  return h('div', { className: cx('gc-message', isUser ? 'user' : 'agent'), key: message.id },
                    !isUser ? h(Avatar, { alias: message.author.alias }) : null,
                    h('div', { className: 'gc-message-body' },
                      h('div', { className: 'gc-message-meta' },
                        h('span', { className: 'gc-message-author' }, isUser ? t('chat.you') : `@${message.author.alias}`),
                        h('span', null, formatClock(message.at, lang)),
                      ),
                      h('div', { className: 'gc-bubble' }, h(RichText, { text: message.text, aliases })),
                    ),
                  )
                }),
              ),
            ),
            h('div', { className: 'gc-composer' },
              h('div', { className: 'gc-mentions' },
                h('span', { className: 'gc-mentions-label' }, t('chat.mention')),
                active.members.map(member =>
                  h('button', { key: member.id, type: 'button', className: 'gc-mention-chip', title: `@${member.alias}`, onMouseDown: event => event.preventDefault(), onClick: () => insertMention(member.alias) }, `@${member.alias}`),
                ),
                active.members.length > 0 ? h('button', { type: 'button', className: 'gc-mention-chip', title: '@user', onMouseDown: event => event.preventDefault(), onClick: () => insertMention('user') }, '@user') : null,
              ),
              h('div', { className: 'gc-input-frame' },
                h('label', { className: 'gc-sr-only', htmlFor: 'gc-composer-input' }, t('chat.placeholder')),
                h('textarea', {
                  id: 'gc-composer-input', ref: textareaRef, className: 'gc-textarea', rows: 1, value: draft, maxLength: 16000,
                  placeholder: active.members.length === 0 ? t('members.empty') : t('chat.placeholder'),
                  disabled: pending !== null || active.members.length === 0,
                  onChange: event => setDraft(event.target.value), onKeyDown: onComposerKeyDown,
                }),
                h('button', {
                  type: 'button', className: 'gc-send', disabled: pending !== null || !draft.trim() || draft.length > 16000 || active.members.length === 0 || mentionState.members.length === 0,
                  'aria-label': pending === 'send_message' ? t('chat.sending') : t('chat.send'), title: t('chat.send'), onClick: () => void submitMessage(),
                }, pending === 'send_message' ? h('span', { className: 'gc-spinner', 'aria-hidden': true, style: { width: '12px', height: '12px' } }) : h(SendGlyph)),
              ),
              h('div', { className: 'gc-composer-foot' },
                draft.trim().length === 0
                  ? h('span', null, t('chat.enterHint'))
                  : draft.length > 16000
                    ? h('span', { className: 'gc-composer-warning' }, t('chat.tooLong'))
                    : mentionState.members.length === 0
                      ? h('span', { className: 'gc-composer-warning' }, t('chat.memberRequired'))
                      : h('span', { className: 'gc-composer-warning ready' }, t('chat.willWake', { names: mentionNames.join(' ') })),
                h('span', { style: { flex: 'none', opacity: .8 } }, draft.length > 0 ? `${draft.length}/16000` : ''),
              ),
            ),
          )
        }

        const membersPanel = membersOpen && active ? h('aside', { id: 'gc-members-panel', ref: membersRef, className: 'gc-members', 'aria-label': t('members.title') },
          h('div', { className: 'gc-members-head' },
            h('div', null,
              h('h4', { className: 'gc-members-title' }, t('members.title')),
              h('p', { className: 'gc-members-hint' }, t('members.hint')),
            ),
            h('button', { type: 'button', className: 'gc-icon-btn', 'aria-label': t('members.closePanel'), title: t('members.closePanel'), onClick: () => { setMembersOpen(false); window.requestAnimationFrame(() => membersButtonRef.current?.focus()) } }, h(CloseGlyph, { size: 15 })),
          ),
          compactLayout && loadError ? h('div', { className: 'gc-notice gc-members-notice', role: 'status' }, t('app.reconnecting', { error: loadError })) : null,
          compactLayout && actionError ? h('div', { className: 'gc-notice error gc-members-notice', role: 'alert' },
            h('span', null, actionError),
            h('button', { type: 'button', className: 'gc-icon-btn', style: { width: '22px', height: '22px' }, 'aria-label': t('chat.dismiss'), onClick: () => setActionError(null) }, h(CloseGlyph, { size: 13 })),
          ) : null,
          h('div', { className: 'gc-members-scroll' },
            active.members.length === 0
              ? h('div', { className: 'gc-empty-members' }, t('members.empty'))
              : h('div', { className: 'gc-member-list' }, active.members.map(member =>
                h('div', { className: 'gc-member-card', key: member.id },
                  h('div', { className: 'gc-member-top' },
                    h(Avatar, { alias: member.alias }),
                    h('div', { className: 'gc-member-who' },
                      h('div', { className: 'gc-member-alias' },
                        h('span', { className: 'gc-status-dot' + (member.running ? ' running' : ''), title: member.running ? t('members.running') : t('members.idle'), 'aria-hidden': true }),
                        h('span', { className: 'gc-member-alias-text' }, `@${member.alias}`),
                      ),
                      h('div', { className: 'gc-member-sub', title: member.title }, member.title || t('common.noTitle')),
                    ),
                  ),
                  h('div', { className: 'gc-member-model' },
                    h('span', { className: 'gc-model-pill', title: member.model ? `${member.model.provider}/${member.model.model}` : t('members.modelUnset') }, member.model ? modelLabel(catalog, member.model, t('members.modelUnset')) : t('members.modelUnset')),
                    member.model?.reasoningEffort ? h('span', null, `· ${effortLabel(catalog, member.model)}`) : null,
                    h('span', { className: 'gc-state-label' + (member.running ? ' running' : '') }, member.running ? t('members.running') : t('members.idle')),
                  ),
                  h('div', { className: 'gc-member-actions' },
                    h('button', { type: 'button', className: 'gc-btn tiny ghost', title: t('members.open'), onClick: () => { try { ctx.uiWorkspace.openSession(member.sessionId); close() } catch (error) { setActionError(error instanceof Error ? error.message : String(error)) } } }, h(ExternalGlyph), t('members.open')),
                    h('button', { type: 'button', className: 'gc-btn tiny ghost', disabled: pending !== null, 'aria-expanded': editingMemberId === member.id ? 'true' : 'false', onClick: () => { setEditingMemberId(current => current === member.id ? null : member.id); setConfirmRemoveId(null) } }, t('members.configure')),
                    h('button', { type: 'button', className: cx('gc-btn tiny ghost', confirmRemoveId === member.id && 'danger solid'), disabled: pending !== null, onClick: () => void removeMember(member) }, confirmRemoveId === member.id ? t('members.removeConfirm') : t('members.remove')),
                  ),
                  editingMemberId === member.id ? h(ModelEditor, {
                    member, catalog, lang, pending, onCancel: () => setEditingMemberId(null), onSave: selection => void saveModel(member, selection),
                  }) : null,
                ),
              )),
            h('div', { className: 'gc-add-box' },
              h('div', { className: 'gc-tabs', role: 'group', 'aria-label': t('members.title') },
                h('button', { type: 'button', className: 'gc-tab', 'data-active': addTab === 'existing' ? 'true' : 'false', 'aria-pressed': addTab === 'existing' ? 'true' : 'false', onClick: () => setAddTab('existing') }, t('members.existingTab')),
                h('button', { type: 'button', className: 'gc-tab', 'data-active': addTab === 'new' ? 'true' : 'false', 'aria-pressed': addTab === 'new' ? 'true' : 'false', onClick: () => setAddTab('new') }, t('members.newTab')),
              ),
              addTab === 'existing' ? h('form', { className: 'gc-add-form', onSubmit: addExisting },
                availableSessions.length === 0
                  ? h('p', { className: 'gc-add-hint' }, t('members.noAvailable'))
                  : h('label', { className: 'gc-field' },
                    h('span', { className: 'gc-sr-only' }, t('members.selectSession')),
                    h('select', { className: 'gc-select', value: existingSessionId, onChange: chooseExisting, disabled: pending !== null },
                      h('option', { value: '' }, t('members.selectSession')),
                      availableSessions.map(session => h('option', { key: session.sessionId, value: session.sessionId },
                        `${session.title || t('common.noTitle')}${session.model ? ` · ${modelLabel(catalog, session.model, `${session.model.provider}/${session.model.model}`)}` : ''}${session.running ? ` · ${t('members.running')}` : ''}`,
                      )),
                    ),
                    h('span', { className: 'gc-field-label' }, t('members.aliasLabel')),
                    h('input', { className: 'gc-input', value: existingAlias, maxLength: 24, placeholder: t('members.aliasPlaceholder'), 'aria-label': t('members.aliasLabel'), onChange: event => setExistingAlias(event.target.value), disabled: pending !== null || !existingSessionId }),
                  ),
                h('p', { className: 'gc-add-hint' }, t('members.titleHint')),
                h('button', { type: 'submit', className: 'gc-btn primary', disabled: pending !== null || !existingSessionId || !existingAlias.trim() }, pending === 'add_existing' ? t('members.saving') : t('members.invite')),
              ) : h('form', { className: 'gc-add-form', onSubmit: addNew },
                h('label', { className: 'gc-field' },
                  h('span', { className: 'gc-field-label' }, t('members.aliasLabel')),
                  h('input', { className: 'gc-input', value: newAlias, maxLength: 24, placeholder: t('members.aliasPlaceholder'), 'aria-label': t('members.aliasLabel'), onChange: event => setNewAlias(event.target.value), disabled: pending !== null }),
                ),
                h('p', { className: 'gc-add-hint' }, t('members.titleHint')),
                h('p', { className: 'gc-add-hint' }, t('members.newHint')),
                h('button', { type: 'submit', className: 'gc-btn primary', disabled: pending !== null || !newAlias.trim() }, pending === 'add_new' ? t('members.saving') : t('members.createAndAdd')),
              ),
            ),
            catalog ? null : h('p', { className: 'gc-add-hint', style: { color: 'var(--dsw-alias-state-warn-primary)' } }, t('members.catalogUnavailable', { error: snapshot.catalogError || '—' })),
          ),
          h('div', { className: 'gc-footer-note' }, t('footer.note')),
        ) : null

        content = h(React.Fragment, null, sidebar, h('div', { className: 'gc-main' }, active ? h('div', { className: 'gc-chat' }, chatBody) : h('div', { className: 'gc-chat' }, notices, chatBody), membersPanel))
      }

      if (minimized) {
        return h('div', { className: 'gc-minibar', role: 'group', 'aria-label': t('app.title') },
          h('button', {
            ref: minibarRef, type: 'button', className: 'gc-minibar-expand', title: t('window.expand'),
            onClick: () => setMinimized(false),
          }, h(GroupGlyph, { size: 17 }), h('span', null, t('app.title'))),
          h('button', {
            type: 'button', className: 'gc-window-btn close gc-minibar-close', 'aria-label': t('window.close'), title: t('window.close'), onClick: close,
          }, h(CloseGlyph, { size: 14 })),
        )
      }

      const titlebar = h('div', {
        className: 'gc-titlebar', 'data-dragging': dragging ? 'true' : 'false',
        onPointerDown: event => beginWindowPointer('move', event),
        onPointerMove: moveWindowPointer,
        onPointerUp: endWindowPointer,
        onPointerCancel: endWindowPointer,
        onLostPointerCapture: endWindowPointer,
      },
      h('div', { className: 'gc-titlebar-title' }, h(GroupGlyph, { size: 16 }), h('span', null, t('app.title'))),
      h('span', { className: 'gc-titlebar-hint' }, t('window.dragHint')),
      h('div', { className: 'gc-titlebar-spacer' }),
      h('button', { type: 'button', className: 'gc-window-btn', 'aria-label': t('window.minimize'), title: t('window.minimize'), onClick: () => setMinimized(true) }, h(MinimizeGlyph)),
      h('button', { type: 'button', className: 'gc-window-btn close', 'aria-label': t('window.close'), title: t('window.close'), onClick: close }, h(CloseGlyph, { size: 15 })),
      )

      return h('div', { className: 'gc-layer' },
        h('section', {
          ref: dialogRef, className: 'gc-dialog', 'data-layout': compactLayout ? 'compact' : 'wide', role: 'dialog', 'aria-modal': 'false', 'aria-label': t('app.title'), tabIndex: -1,
          style: { left: `${windowBox.x}px`, top: `${windowBox.y}px`, width: `${windowBox.w}px`, height: `${windowBox.h}px` },
        },
        titlebar,
        h('div', { className: 'gc-body' }, content),
        toast ? h('div', { className: 'gc-toast', role: 'status' }, toast.text) : null,
        h('div', {
          className: 'gc-resize-handle', title: t('window.resize'), 'aria-hidden': true,
          onPointerDown: event => beginWindowPointer('resize', event),
          onPointerMove: moveWindowPointer, onPointerUp: endWindowPointer, onPointerCancel: endWindowPointer, onLostPointerCapture: endWindowPointer,
        }, h(ResizeGlyph, { size: 14 })),
        ))
    }

    return {
      inject: ['slots', 'locale', 'uiWorkspace'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'group-chat: client dictionaries')
        ctx.effect(() => {
          const style = document.createElement('style')
          style.setAttribute('data-dsh-plugin', 'group-chat')
          style.textContent = STYLES
          document.head.appendChild(style)
          return () => style.remove()
        }, 'group-chat: client styles')
        const openStore = createOpenStore()
        const expandStore = createOpenStore(0)
        const unreadStore = createOpenStore({ count: 0 })
        const seenByGroup = new Map()
        const activity = {
          markSeen(snapshot) {
            for (const group of snapshot.groups || []) {
              const last = group.messages[group.messages.length - 1]?.id || ''
              seenByGroup.set(group.id, last)
            }
            if (unreadStore.get().count !== 0) unreadStore.set({ count: 0 })
          },
          async poll() {
            const next = await fetchState()
            let unread = 0
            for (const group of next.groups || []) {
              const last = group.messages[group.messages.length - 1]?.id || ''
              if (!seenByGroup.has(group.id)) {
                seenByGroup.set(group.id, last)
                continue
              }
              const seen = seenByGroup.get(group.id)
              if (seen === last) continue
              const at = group.messages.findIndex(message => message.id === seen)
              const candidates = at >= 0 ? group.messages.slice(at + 1) : group.messages
              unread += candidates.filter(message => message.author?.kind === 'agent').length
            }
            if (unreadStore.get().count !== unread) unreadStore.set({ count: unread })
          },
        }
        const close = () => openStore.set(false)
        ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action', id: 'group-chat.entry', order: -10, locale: NS,
          inject: () => ({ openStore, expandStore, unreadStore, activity, ctx }),
        }, GroupLauncher))
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay', id: 'group-chat.dialog', order: 90, locale: NS,
          inject: () => ({ close, expandStore, activity, ctx }),
        }, function GroupChatOverlay(props) {
          const open = React.useSyncExternalStore(openStore.subscribe, openStore.get)
          const expandSignal = React.useSyncExternalStore(expandStore.subscribe, expandStore.get)
          return open ? h(GroupChatDialog, { ctx, close: props.close || close, activity: props.activity, expandSignal }) : null
        }))
      },
    }
  },
})
