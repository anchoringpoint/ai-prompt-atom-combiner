// ==UserScript==
// @name         AI Prompt 原子规则组合器 v4.1（支持自定义原子词、预设与分组）
// @namespace    https://github.com/anchoringpoint/ai-prompt-atom-combiner
// @version      4.1.2
// @description  在 AI 聊天页面组合和插入自定义提示词，支持预设、分组和可拖动的折叠面板
// @author       anchoringpoint
// @license      MIT
// @match        https://chatgpt.com/*
// @match        https://claude.ai/*
// @match        https://gemini.google.com/*
// @match        https://aistudio.google.com/*
// @match        https://grok.com/*
// @match        https://www.perplexity.ai/*
// @match        https://perplexity.ai/*
// @match        https://copilot.com/*
// @match        https://copilot.microsoft.com/*
// @match        https://poe.com/*
// @match        https://openrouter.ai/*
// @match        https://chat.deepseek.com/*
// @match        https://www.kimi.com/*
// @match        https://kimi.moonshot.cn/*
// @match        https://www.doubao.com/*
// @match        https://yuanbao.tencent.com/*
// @match        https://tongyi.aliyun.com/*
// @match        https://chat.qwen.ai/*
// @match        https://chatglm.cn/*
// @match        https://yiyan.baidu.com/*
// @match        https://metaso.cn/*
// @grant        GM_addStyle
// @grant        GM_setValue
// @grant        GM_getValue
// @run-at       document-start
// ==/UserScript==

(function () {
    'use strict';

    if (window.top !== window.self) return;

    const DEFAULT_GROUPS = [
        { id: 'task', name: '1. 任务与视角' },
        { id: 'logic', name: '2. 联网、拆解深度与逻辑' },
        { id: 'style', name: '3. 风格、排版与防跑偏' }
    ];

    const DEFAULT_RULES = [
        {
            id: 'paper_meta',
            group: 'task',
            label: '论文背景/会议/arXiv',
            text: '对论文注意下所属的会议与作者团队是属于哪里的，什么时候挂到arxiv上的，一定要是论文正文PDF，讲一下文章的背景，相关研究的脉络。'
        },
        {
            id: 'mentor_ver',
            group: 'task',
            label: '讲解给导师版',
            text: '把它重构成适合讲解给导师的版本，简单直观易懂，不要比喻，看一遍能想象出来直观，最好包含一些关键细节，比如关键数值，需要说明具体方法，研究效果，每一步讲明白motivation、本质、做法。'
        },
        {
            id: 'contrib_idea',
            group: 'task',
            label: '贡献/不足/大胆Idea',
            text: '通读全文，你觉得本文最核心的贡献是什么，还有什么缺陷和不足。如果我想沿着这个工作开展新的工作，你觉得最有价值的idea和最有价值的方向是什么，开放些，大胆些设想idea，不要老是不要。'
        },
        {
            id: 'video_text',
            group: 'task',
            label: '视频/文案细节梳理',
            text: '具有细节的梳理解读解析该视频/文案，先不判断它对错，只还原这段话的内部逻辑，尽量丰富尽量保留细节，注意摘抄一些有启发的句子。'
        },
        {
            id: 'novice_exam',
            group: 'task',
            label: '新手/应试背景',
            text: '讲下背景知识，面向新手，面向应试。'
        },
        {
            id: 'zhihu_art',
            group: 'task',
            label: '知乎文章+概要',
            text: '生成一篇可以独立发表的知乎文章，以及一个不超过1000字的概要，还有标题。'
        },
        {
            id: 'xhs_art',
            group: 'task',
            label: 'xhs知乎风短文',
            text: '生成一篇可以独立发表的xhs文章，知乎文风，不超过1000字，带标题和#tag。'
        },
        {
            id: 'cover_design',
            group: 'task',
            label: '清新平面封面',
            text: '生成一个平面设计风格，清新，自然简洁的，不AI风的封面。'
        },
        {
            id: 'handoff_note',
            group: 'task',
            label: '下轮对话+笔记归档',
            text: '总结下上面所有内容，用于开启下一次对话；同时总结下上面所有内容，提供有价值的复习资料与启发资料，作为文档收录进笔记系统。'
        },
        {
            id: 'web_search',
            group: 'logic',
            label: '积极联网搜索',
            text: '积极联网搜索核实相关事实、最新进展与社区现有方案，不要只靠内置知识直接作答，确保引用信息准确最新。'
        },
        {
            id: 'core_脉络',
            group: 'logic',
            label: '先整体后局部/跳基础',
            text: '用中文回复，一步步拆解概念，最基础的不用比如宽泛领域的如agent、RLHF、prefill、int4，如有需要进行举例说明，优先专注于核心脉络，理解主题思想与主要用法，先不判断它对错，只还原这段话的内部逻辑，先理解整体，再拆分局部，先给出全局的通俗速览。'
        },
        {
            id: 'academic_easy',
            group: 'logic',
            label: '通俗学术/无硬核数学',
            text: '讲解一下，通俗些，我没相关深厚背景知识，保留学术化的，保证易懂的，不要硬核数学，条理清晰地梳理清楚逻辑链，找到关键问题点，最好包含一些关键细节，比如关键数值，需要说明具体方法，研究效果。'
        },
        {
            id: 'months_later',
            group: 'logic',
            label: '隔月秒懂/研究者视角',
            text: '重构，做到扫一眼就懂每一步在干什么，要求隔了多个月再看能直接get，讲解要内在地包含从研究者看到此类问题会怎么深入挖掘，不用特意列出来。'
        },
        {
            id: 'no_metaphor',
            group: 'style',
            label: '不要比喻',
            text: '不要比喻。'
        },
        {
            id: 'h4_review',
            group: 'style',
            label: '四级标题分行复习',
            text: '总结，就是足够简短，同时易懂，主要目的是扫一眼快速复习，不要一段，注意分一下行，最好包含一些关键细节，比如关键数值，使用####四级标题。'
        },
        {
            id: 'de_ai_svo',
            group: 'style',
            label: '去AI味/主谓宾/防御MD',
            text: '去掉无意义的假口语化、比喻、总结，改掉“不是……而是……”句式，不要有“不是”“不能”这种很AI味的话，使用中文习惯的主谓宾表达方式，防御性表述放入独立MD文档。'
        },
        {
            id: 'student_paper',
            group: 'style',
            label: '学生论文/引用黑字',
            text: '一切从学生视角，符合学生论文，不要画蛇添足（比如不把效率超过 100%解释为算法工作量减少）。另外引用应该可以链接到后文文献，黑色字体。'
        },
        {
            id: 'zhihu_radical',
            group: 'style',
            label: '激进/知乎键政视角',
            text: '采用一种更激进的视角，更偏向于知乎人士的视角，更键政者的视角，不要从宣传正能量的视角。'
        },
        {
            id: 'no_anchor',
            group: 'style',
            label: '防举例收束范围',
            text: '注意，这里只是为了帮助你理解的举例，不是指定的范围限制，不是要求工作必须围绕这些例子为中心展开，对于举了例子但实际上根本没有涉及的事项，无需强行覆盖；对于其他符合要求的事项，即使我没有明确举出也应当主动覆盖。'
        }
    ];

    const DEFAULT_PRESETS = [
        { id: 'p_mentor', name: '导师论文全套', ids: ['web_search', 'paper_meta', 'mentor_ver', 'contrib_idea', 'no_metaphor', 'no_anchor'] },
        { id: 'p_concept', name: '概念速通', ids: ['web_search', 'core_脉络', 'academic_easy', 'months_later', 'no_metaphor'] },
        { id: 'p_zhihu', name: '知乎长文', ids: ['web_search', 'zhihu_art', 'zhihu_radical', 'de_ai_svo', 'no_anchor'] },
        { id: 'p_xhs', name: 'xhs短文', ids: ['xhs_art', 'de_ai_svo', 'cover_design'] },
        { id: 'p_review', name: '快速复习卡片', ids: ['h4_review', 'no_metaphor', 'de_ai_svo'] },
        { id: 'p_handoff', name: '收尾归档', ids: ['handoff_note', 'h4_review'] }
    ];

    const STORAGE_GROUPS_KEY = 'pcb_custom_groups_v4';
    const STORAGE_RULES_KEY = 'pcb_custom_rules_v4';
    const STORAGE_PRESETS_KEY = 'pcb_custom_presets_v4';
    const POS_KEY = 'pcb_saved_position_v1';

    function storageGet(key, fallback) {
        try {
            if (typeof GM_getValue === 'function') {
                const val = GM_getValue(key, null);
                if (val !== null && val !== undefined) return val;
            }
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) {
            return fallback;
        }
    }

    function storageSet(key, val) {
        try {
            if (typeof GM_setValue === 'function') {
                GM_setValue(key, val);
            } else {
                localStorage.setItem(key, JSON.stringify(val));
            }
        } catch (e) {}
    }

    let GROUPS = storageGet(STORAGE_GROUPS_KEY, null) || JSON.parse(JSON.stringify(DEFAULT_GROUPS));
    let RULES = storageGet(STORAGE_RULES_KEY, null) || JSON.parse(JSON.stringify(DEFAULT_RULES));
    let PRESETS = storageGet(STORAGE_PRESETS_KEY, null) || JSON.parse(JSON.stringify(DEFAULT_PRESETS));

    function saveAllData() {
        storageSet(STORAGE_GROUPS_KEY, GROUPS);
        storageSet(STORAGE_RULES_KEY, RULES);
        storageSet(STORAGE_PRESETS_KEY, PRESETS);
    }

    const cssText = `
        #prompt-combo-bar {
            position: fixed !important;
            top: 58px;
            right: 16px;
            z-index: 2147483647 !important;
            background: rgba(24, 24, 27, 0.95) !important;
            backdrop-filter: blur(10px) !important;
            border: 1px solid rgba(255, 255, 255, 0.18) !important;
            border-radius: 9px !important;
            padding: 6px 8px !important;
            color: #f4f4f5 !important;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
            font-size: 11.5px !important;
            line-height: 1.35 !important;
            box-shadow: 0 6px 24px rgba(0, 0, 0, 0.45) !important;
            width: 340px !important;
            max-width: calc(100vw - 24px) !important;
            max-height: 82vh !important;
            overflow-y: auto !important;
            box-sizing: border-box !important;
            text-align: left !important;
        }
        #prompt-combo-bar.pcb-collapsed {
            padding: 5px 9px !important;
            width: auto !important;
            overflow: hidden !important;
            border-radius: 99px !important;
        }
        .pcb-header {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 8px !important;
            cursor: move !important;
            user-select: none !important;
        }
        .pcb-title {
            font-weight: 600 !important;
            font-size: 11.5px !important;
            color: #e4e4e7 !important;
            display: flex !important;
            align-items: center !important;
            gap: 4px !important;
            white-space: nowrap !important;
        }
        .pcb-count {
            background: #2563eb !important;
            color: #fff !important;
            font-size: 10px !important;
            padding: 0 5px !important;
            border-radius: 99px !important;
            display: none;
        }
        .pcb-header-btns {
            display: flex !important;
            align-items: center !important;
            gap: 4px !important;
        }
        .pcb-icon-btn {
            background: transparent !important;
            border: none !important;
            color: #a1a1aa !important;
            cursor: pointer !important;
            font-size: 13px !important;
            line-height: 1 !important;
            padding: 1px 4px !important;
            border-radius: 4px !important;
        }
        .pcb-icon-btn:hover { color: #fff !important; background: rgba(255,255,255,0.1) !important; }
        .pcb-icon-btn.active { color: #60a5fa !important; }
        #prompt-combo-bar.pcb-collapsed .pcb-settings-btn { display: none !important; }

        .pcb-body {
            margin-top: 6px !important;
            display: flex !important;
            flex-direction: column !important;
            gap: 6px !important;
        }
        #prompt-combo-bar.pcb-collapsed .pcb-body,
        #prompt-combo-bar.pcb-settings-open .pcb-body {
            display: none !important;
        }
        .pcb-presets {
            display: flex !important;
            flex-wrap: wrap !important;
            gap: 3px !important;
            padding-bottom: 5px !important;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1) !important;
        }
        .pcb-preset-btn {
            background: rgba(16, 185, 129, 0.12) !important;
            border: 1px solid rgba(16, 185, 129, 0.32) !important;
            color: #6ee7b7 !important;
            border-radius: 4px !important;
            padding: 2px 5px !important;
            font-size: 10.5px !important;
            cursor: pointer !important;
        }
        .pcb-preset-btn:hover { background: rgba(16, 185, 129, 0.25) !important; }
        .pcb-preset-btn.active {
            background: #10b981 !important;
            border-color: #34d399 !important;
            color: #064e3b !important;
            font-weight: 600 !important;
        }
        .pcb-groups-wrap {
            display: flex !important;
            flex-direction: column !important;
            gap: 6px !important;
        }
        .pcb-section-title {
            font-size: 10px !important;
            color: #a1a1aa !important;
            margin-bottom: 2px !important;
            user-select: none !important;
        }
        .pcb-tags {
            display: flex !important;
            flex-wrap: wrap !important;
            gap: 3px !important;
        }
        .pcb-tag {
            display: inline-flex !important;
            align-items: center !important;
            padding: 2px 6px !important;
            border-radius: 5px !important;
            background: rgba(255, 255, 255, 0.07) !important;
            border: 1px solid rgba(255, 255, 255, 0.11) !important;
            cursor: pointer !important;
            user-select: none !important;
            font-size: 11px !important;
            color: #e4e4e7 !important;
            margin: 0 !important;
        }
        .pcb-tag:hover { background: rgba(255, 255, 255, 0.15) !important; }
        .pcb-tag.active {
            background: rgba(59, 130, 246, 0.3) !important;
            border-color: #3b82f6 !important;
            color: #93c5fd !important;
            font-weight: 500 !important;
        }
        .pcb-tag input { display: none !important; }
        .pcb-actions {
            display: flex !important;
            gap: 5px !important;
            justify-content: flex-end !important;
            margin-top: 2px !important;
            padding-top: 5px !important;
            border-top: 1px solid rgba(255, 255, 255, 0.1) !important;
        }
        .pcb-btn {
            padding: 3px 8px !important;
            border-radius: 5px !important;
            border: none !important;
            font-size: 11px !important;
            font-weight: 500 !important;
            cursor: pointer !important;
            color: #fff !important;
        }
        .pcb-btn:hover { opacity: 0.88 !important; }
        .pcb-btn-clear { background: rgba(255, 255, 255, 0.12) !important; color: #d4d4d8 !important; }
        .pcb-btn-copy { background: rgba(255, 255, 255, 0.18) !important; color: #f4f4f5 !important; }
        .pcb-btn-inject { background: #2563eb !important; color: #fff !important; }
        .pcb-btn-green { background: #059669 !important; color: #fff !important; }
        .pcb-btn-red { background: #dc2626 !important; color: #fff !important; }

        #prompt-combo-bar .pcb-settings-panel {
            margin-top: 6px !important;
            display: none !important;
            flex-direction: column !important;
            gap: 8px !important;
            border-top: 1px solid rgba(255, 255, 255, 0.12) !important;
            padding-top: 6px !important;
        }
        #prompt-combo-bar.pcb-settings-open:not(.pcb-collapsed) .pcb-settings-panel {
            display: flex !important;
        }
        .pcb-tabs {
            display: flex !important;
            gap: 3px !important;
        }
        .pcb-tab {
            flex: 1 !important;
            padding: 4px 2px !important;
            text-align: center !important;
            background: rgba(255, 255, 255, 0.08) !important;
            border: 1px solid rgba(255, 255, 255, 0.1) !important;
            border-radius: 5px !important;
            color: #a1a1aa !important;
            cursor: pointer !important;
            font-size: 10.5px !important;
            white-space: nowrap !important;
        }
        .pcb-tab.active {
            background: rgba(37, 99, 235, 0.3) !important;
            border-color: #3b82f6 !important;
            color: #fff !important;
            font-weight: 600 !important;
        }
        .pcb-form {
            display: flex !important;
            flex-direction: column !important;
            gap: 5px !important;
            background: rgba(0, 0, 0, 0.25) !important;
            padding: 6px !important;
            border-radius: 6px !important;
        }
        .pcb-input, .pcb-select, .pcb-textarea {
            width: 100% !important;
            box-sizing: border-box !important;
            background: rgba(255, 255, 255, 0.08) !important;
            border: 1px solid rgba(255, 255, 255, 0.16) !important;
            border-radius: 4px !important;
            color: #f4f4f5 !important;
            padding: 4px 6px !important;
            font-size: 11px !important;
            font-family: inherit !important;
            outline: none !important;
        }
        .pcb-textarea {
            min-height: 54px !important;
            resize: vertical !important;
        }
        .pcb-select option {
            background: #18181b !important;
            color: #f4f4f5 !important;
        }
        .pcb-list {
            display: flex !important;
            flex-direction: column !important;
            gap: 4px !important;
            max-height: 180px !important;
            overflow-y: auto !important;
        }
        .pcb-list-item {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 5px !important;
            background: rgba(255, 255, 255, 0.05) !important;
            padding: 4px 6px !important;
            border-radius: 4px !important;
            font-size: 11px !important;
        }
        .pcb-list-item-title {
            flex: 1 !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
            white-space: nowrap !important;
            color: #e4e4e7 !important;
        }
        .pcb-mini-btn {
            background: rgba(255, 255, 255, 0.12) !important;
            border: none !important;
            color: #e4e4e7 !important;
            border-radius: 3px !important;
            padding: 1px 5px !important;
            font-size: 10px !important;
            cursor: pointer !important;
        }
        .pcb-mini-btn.del { color: #fca5a5 !important; background: rgba(220, 38, 38, 0.25) !important; }
    `;

    function injectStyles() {
        if (document.getElementById('pcb-style-injected')) return;
        try {
            if (document.adoptedStyleSheets && typeof CSSStyleSheet !== 'undefined') {
                const sheet = new CSSStyleSheet();
                sheet.replaceSync(cssText);
                document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
                const marker = document.createElement('meta');
                marker.id = 'pcb-style-injected';
                (document.head || document.documentElement).appendChild(marker);
                return;
            }
        } catch (e) {}
        try {
            if (typeof GM_addStyle === 'function') {
                GM_addStyle(cssText);
                return;
            }
        } catch (e) {}
        const s = document.createElement('style');
        s.id = 'pcb-style-injected';
        s.textContent = cssText;
        (document.head || document.documentElement).appendChild(s);
    }

    function h(tag, props = {}, children = []) {
        const node = document.createElement(tag);
        for (const [k, v] of Object.entries(props)) {
            if (k === 'className') node.className = v;
            else if (k === 'textContent') node.textContent = v;
            else if (k.startsWith('on') && typeof v === 'function') {
                node.addEventListener(k.slice(2).toLowerCase(), v);
            } else {
                node.setAttribute(k, v);
            }
        }
        for (const child of children) {
            if (typeof child === 'string') node.appendChild(document.createTextNode(child));
            else if (child) node.appendChild(child);
        }
        return node;
    }

    function clearChildren(el) {
        while (el.firstChild) el.removeChild(el.firstChild);
    }

    const countBadge = h('span', { className: 'pcb-count', textContent: '0' });
    const settingsBtn = h('button', { className: 'pcb-icon-btn pcb-settings-btn', title: '自定义原子提示词、预设与分组', textContent: '⚙' });
    const toggleBtn = h('button', { className: 'pcb-icon-btn', title: '展开/收起', textContent: '+' });

    const presetsContainer = h('div', { className: 'pcb-presets', title: '点击选中预设，再次点击取消' });
    const groupsWrapContainer = h('div', { className: 'pcb-groups-wrap' });

    const clearBtn = h('button', { className: 'pcb-btn pcb-btn-clear', textContent: '清空' });
    const copyBtn = h('button', { className: 'pcb-btn pcb-btn-copy', title: '仅复制到剪贴板', textContent: '复制' });
    const injectBtn = h('button', { className: 'pcb-btn pcb-btn-inject', textContent: '注入输入框' });

    const header = h('div', { className: 'pcb-header', title: '按住拖动位置，点击展开/收起' }, [
        h('span', { className: 'pcb-title' }, ['⚡ 原子提示词 ', countBadge]),
        h('div', { className: 'pcb-header-btns' }, [settingsBtn, toggleBtn])
    ]);

    const mainBody = h('div', { className: 'pcb-body' }, [
        presetsContainer,
        groupsWrapContainer,
        h('div', { className: 'pcb-actions' }, [clearBtn, copyBtn, injectBtn])
    ]);

    const settingsPanel = h('div', { className: 'pcb-settings-panel' });
    const container = h('div', { id: 'prompt-combo-bar', className: 'pcb-collapsed' }, [header, mainBody, settingsPanel]);

    let presetButtons = [];
    let selectedRuleIds = new Set();
    let selectionClearedAfterInjection = false;

    function syncUIState() {
        countBadge.textContent = String(selectedRuleIds.size);
        countBadge.style.display = selectedRuleIds.size > 0 ? 'inline-block' : 'none';

        container.querySelectorAll('input[data-rule-id]').forEach(cb => {
            const checked = selectedRuleIds.has(cb.dataset.ruleId);
            cb.checked = checked;
            cb.parentElement.classList.toggle('active', checked);
        });

        presetButtons.forEach(({ btn, preset }) => {
            const validIds = preset.ids.filter(id => RULES.some(r => r.id === id));
            const isMatch = validIds.length > 0 && validIds.every(id => selectedRuleIds.has(id)) && selectedRuleIds.size === validIds.length;
            btn.classList.toggle('active', isMatch);
        });
    }

    function renderMainTagsAndPresets() {
        clearChildren(groupsWrapContainer);
        clearChildren(presetsContainer);
        presetButtons = [];

        GROUPS.forEach((grp, idx) => {
            const tagsBox = h('div', { className: 'pcb-tags' });
            const groupRules = RULES.filter(r => r.group === grp.id || (idx === 0 && !GROUPS.some(g => g.id === r.group)));

            groupRules.forEach(rule => {
                const checkbox = h('input', { type: 'checkbox' });
                checkbox.dataset.ruleId = rule.id;
                const label = h('label', { className: 'pcb-tag', title: rule.text }, [
                    checkbox,
                    h('span', { textContent: rule.label })
                ]);
                checkbox.addEventListener('change', () => {
                    selectionClearedAfterInjection = false;
                    if (checkbox.checked) selectedRuleIds.add(rule.id);
                    else selectedRuleIds.delete(rule.id);
                    syncUIState();
                });
                tagsBox.appendChild(label);
            });

            groupsWrapContainer.appendChild(h('div', {}, [
                h('div', { className: 'pcb-section-title', textContent: grp.name }),
                tagsBox
            ]));
        });

        PRESETS.forEach(preset => {
            const btn = h('button', {
                className: 'pcb-preset-btn',
                textContent: preset.name,
                onClick: () => {
                    const currentlyActive = btn.classList.contains('active');
                    selectionClearedAfterInjection = false;
                    selectedRuleIds.clear();
                    if (!currentlyActive) {
                        preset.ids.forEach(id => {
                            if (RULES.some(r => r.id === id)) selectedRuleIds.add(id);
                        });
                    }
                    syncUIState();
                }
            });
            presetButtons.push({ btn, preset });
            presetsContainer.appendChild(btn);
        });

        syncUIState();
    }

    renderMainTagsAndPresets();

    let isSettingsOpen = false;
    let activeSettingTab = 'rules';
    let editingRuleId = null;
    let editingPresetId = null;
    let editingGroupId = null;

    function toggleSettings(forceState) {
        isSettingsOpen = typeof forceState === 'boolean' ? forceState : !isSettingsOpen;
        settingsBtn.classList.toggle('active', isSettingsOpen);
        container.classList.toggle('pcb-settings-open', isSettingsOpen);
        if (isSettingsOpen) {
            renderSettingsContent();
        } else {
            renderMainTagsAndPresets();
        }
        keepPanelInViewport();
    }

    settingsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleSettings();
    });

    function renderSettingsContent() {
        clearChildren(settingsPanel);

        const tabRules = h('div', {
            className: `pcb-tab ${activeSettingTab === 'rules' ? 'active' : ''}`,
            textContent: '① 原子提示词',
            onClick: () => { activeSettingTab = 'rules'; editingRuleId = null; renderSettingsContent(); }
        });
        const tabPresets = h('div', {
            className: `pcb-tab ${activeSettingTab === 'presets' ? 'active' : ''}`,
            textContent: '② 组合预设',
            onClick: () => { activeSettingTab = 'presets'; editingPresetId = null; renderSettingsContent(); }
        });
        const tabGroups = h('div', {
            className: `pcb-tab ${activeSettingTab === 'groups' ? 'active' : ''}`,
            textContent: '③ 原子分组',
            onClick: () => { activeSettingTab = 'groups'; editingGroupId = null; renderSettingsContent(); }
        });
        settingsPanel.appendChild(h('div', { className: 'pcb-tabs' }, [tabRules, tabPresets, tabGroups]));

        if (activeSettingTab === 'rules') {
            renderRuleEditor();
        } else if (activeSettingTab === 'presets') {
            renderPresetEditor();
        } else {
            renderGroupEditor();
        }

        const resetBtn = h('button', {
            className: 'pcb-btn pcb-btn-red',
            textContent: '恢复初始默认',
            onClick: () => {
                if (!confirm('确定清空所有自定义修改，恢复为初始默认分组、提示词和预设吗？')) return;
                GROUPS = JSON.parse(JSON.stringify(DEFAULT_GROUPS));
                RULES = JSON.parse(JSON.stringify(DEFAULT_RULES));
                PRESETS = JSON.parse(JSON.stringify(DEFAULT_PRESETS));
                saveAllData();
                renderSettingsContent();
            }
        });
        const doneBtn = h('button', {
            className: 'pcb-btn pcb-btn-inject',
            textContent: '完成并返回',
            onClick: () => toggleSettings(false)
        });
        settingsPanel.appendChild(h('div', { className: 'pcb-actions' }, [resetBtn, doneBtn]));
    }

    function renderRuleEditor() {
        const editingRule = editingRuleId ? RULES.find(r => r.id === editingRuleId) : null;

        const labelInput = h('input', {
            className: 'pcb-input',
            placeholder: '标签短名称（如：硬核Infra视角）',
            value: editingRule ? editingRule.label : ''
        });

        const groupSelect = h('select', { className: 'pcb-select' },
            GROUPS.map(g => h('option', { value: g.id, textContent: `分组：${g.name}` }))
        );
        if (editingRule && GROUPS.some(g => g.id === editingRule.group)) {
            groupSelect.value = editingRule.group;
        } else if (GROUPS.length > 0) {
            groupSelect.value = GROUPS[0].id;
        }

        const textArea = h('textarea', {
            className: 'pcb-textarea',
            placeholder: '输入完整的原子提示词内容...'
        });
        textArea.value = editingRule ? editingRule.text : '';

        const saveRuleBtn = h('button', {
            className: 'pcb-btn pcb-btn-green',
            textContent: editingRule ? '保存修改' : '+ 添加原子提示词',
            onClick: () => {
                const label = labelInput.value.trim();
                const text = textArea.value.trim();
                const group = groupSelect.value || (GROUPS[0] && GROUPS[0].id) || 'task';
                if (!label || !text) {
                    alert('请填写标签短名称和提示词内容');
                    return;
                }
                if (editingRule) {
                    editingRule.label = label;
                    editingRule.group = group;
                    editingRule.text = text;
                    editingRuleId = null;
                } else {
                    RULES.push({ id: 'custom_' + Date.now(), group, label, text });
                }
                saveAllData();
                renderSettingsContent();
            }
        });

        const formChildren = [labelInput, groupSelect, textArea, h('div', { style: 'display:flex;gap:4px;justify-content:flex-end;' }, [
            editingRule ? h('button', {
                className: 'pcb-btn pcb-btn-clear',
                textContent: '取消编辑',
                onClick: () => { editingRuleId = null; renderSettingsContent(); }
            }) : null,
            saveRuleBtn
        ])];
        settingsPanel.appendChild(h('div', { className: 'pcb-form' }, formChildren));

        const listEl = h('div', { className: 'pcb-list' });
        RULES.forEach(rule => {
            const grpObj = GROUPS.find(g => g.id === rule.group);
            const grpName = grpObj ? grpObj.name : '未分组';
            const editBtn = h('button', {
                className: 'pcb-mini-btn',
                textContent: '改',
                onClick: () => { editingRuleId = rule.id; renderSettingsContent(); }
            });
            const delBtn = h('button', {
                className: 'pcb-mini-btn del',
                textContent: '删',
                onClick: () => {
                    RULES = RULES.filter(r => r.id !== rule.id);
                    selectedRuleIds.delete(rule.id);
                    saveAllData();
                    renderSettingsContent();
                }
            });
            listEl.appendChild(h('div', { className: 'pcb-list-item' }, [
                h('span', { className: 'pcb-list-item-title', title: rule.text, textContent: `[${grpName}] ${rule.label}` }),
                editBtn,
                delBtn
            ]));
        });
        settingsPanel.appendChild(listEl);
    }

    function renderPresetEditor() {
        const editingPreset = editingPresetId ? PRESETS.find(p => p.id === editingPresetId) : null;
        const draftIds = new Set(editingPreset ? editingPreset.ids : Array.from(selectedRuleIds));

        const nameInput = h('input', {
            className: 'pcb-input',
            placeholder: '预设名称（如：组会硬核拆解）',
            value: editingPreset ? editingPreset.name : ''
        });

        const miniTagsBox = h('div', { className: 'pcb-tags', style: 'max-height:95px;overflow-y:auto;padding:2px 0;' });
        RULES.forEach(rule => {
            const tag = h('span', {
                className: `pcb-tag ${draftIds.has(rule.id) ? 'active' : ''}`,
                textContent: rule.label,
                onClick: () => {
                    if (draftIds.has(rule.id)) {
                        draftIds.delete(rule.id);
                        tag.classList.remove('active');
                    } else {
                        draftIds.add(rule.id);
                        tag.classList.add('active');
                    }
                }
            });
            miniTagsBox.appendChild(tag);
        });

        const savePresetBtn = h('button', {
            className: 'pcb-btn pcb-btn-green',
            textContent: editingPreset ? '保存预设' : '+ 保存为新预设',
            onClick: () => {
                const name = nameInput.value.trim();
                const ids = Array.from(draftIds);
                if (!name || ids.length === 0) {
                    alert('请填写预设名称并至少点选 1 个原子提示词');
                    return;
                }
                if (editingPreset) {
                    editingPreset.name = name;
                    editingPreset.ids = ids;
                    editingPresetId = null;
                } else {
                    PRESETS.push({ id: 'preset_' + Date.now(), name, ids });
                }
                saveAllData();
                renderSettingsContent();
            }
        });

        settingsPanel.appendChild(h('div', { className: 'pcb-form' }, [
            nameInput,
            h('div', { className: 'pcb-section-title', textContent: '点击选择该预设包含的原子词（默认带入当前已选）：' }),
            miniTagsBox,
            h('div', { style: 'display:flex;gap:4px;justify-content:flex-end;' }, [
                editingPreset ? h('button', {
                    className: 'pcb-btn pcb-btn-clear',
                    textContent: '取消',
                    onClick: () => { editingPresetId = null; renderSettingsContent(); }
                }) : null,
                savePresetBtn
            ])
        ]));

        const listEl = h('div', { className: 'pcb-list' });
        PRESETS.forEach(preset => {
            const editBtn = h('button', {
                className: 'pcb-mini-btn',
                textContent: '改',
                onClick: () => { editingPresetId = preset.id; renderSettingsContent(); }
            });
            const delBtn = h('button', {
                className: 'pcb-mini-btn del',
                textContent: '删',
                onClick: () => {
                    PRESETS = PRESETS.filter(p => p.id !== preset.id);
                    saveAllData();
                    renderSettingsContent();
                }
            });
            listEl.appendChild(h('div', { className: 'pcb-list-item' }, [
                h('span', { className: 'pcb-list-item-title', textContent: `${preset.name} (${preset.ids.length}项)` }),
                editBtn,
                delBtn
            ]));
        });
        settingsPanel.appendChild(listEl);
    }

    function renderGroupEditor() {
        const editingGroup = editingGroupId ? GROUPS.find(g => g.id === editingGroupId) : null;

        const groupNameInput = h('input', {
            className: 'pcb-input',
            placeholder: '分组名称（如：4. 代码与工程规范）',
            value: editingGroup ? editingGroup.name : ''
        });

        const saveGroupBtn = h('button', {
            className: 'pcb-btn pcb-btn-green',
            textContent: editingGroup ? '保存分组名' : '+ 新建分组',
            onClick: () => {
                const name = groupNameInput.value.trim();
                if (!name) {
                    alert('请填写分组名称');
                    return;
                }
                if (editingGroup) {
                    editingGroup.name = name;
                    editingGroupId = null;
                } else {
                    GROUPS.push({ id: 'grp_' + Date.now(), name });
                }
                saveAllData();
                renderSettingsContent();
            }
        });

        settingsPanel.appendChild(h('div', { className: 'pcb-form' }, [
            groupNameInput,
            h('div', { style: 'display:flex;gap:4px;justify-content:flex-end;' }, [
                editingGroup ? h('button', {
                    className: 'pcb-btn pcb-btn-clear',
                    textContent: '取消',
                    onClick: () => { editingGroupId = null; renderSettingsContent(); }
                }) : null,
                saveGroupBtn
            ])
        ]));

        const listEl = h('div', { className: 'pcb-list' });
        GROUPS.forEach((grp, idx) => {
            const count = RULES.filter(r => r.group === grp.id).length;
            const upBtn = h('button', {
                className: 'pcb-mini-btn',
                title: '上移',
                textContent: '↑',
                onClick: () => {
                    if (idx === 0) return;
                    [GROUPS[idx - 1], GROUPS[idx]] = [GROUPS[idx], GROUPS[idx - 1]];
                    saveAllData();
                    renderSettingsContent();
                }
            });
            const downBtn = h('button', {
                className: 'pcb-mini-btn',
                title: '下移',
                textContent: '↓',
                onClick: () => {
                    if (idx === GROUPS.length - 1) return;
                    [GROUPS[idx], GROUPS[idx + 1]] = [GROUPS[idx + 1], GROUPS[idx]];
                    saveAllData();
                    renderSettingsContent();
                }
            });
            const editBtn = h('button', {
                className: 'pcb-mini-btn',
                textContent: '改',
                onClick: () => { editingGroupId = grp.id; renderSettingsContent(); }
            });
            const delBtn = h('button', {
                className: 'pcb-mini-btn del',
                textContent: '删',
                onClick: () => {
                    if (GROUPS.length <= 1) {
                        alert('至少需要保留 1 个原子分组');
                        return;
                    }
                    GROUPS = GROUPS.filter(g => g.id !== grp.id);
                    const fallbackId = GROUPS[0].id;
                    RULES.forEach(r => {
                        if (r.group === grp.id) r.group = fallbackId;
                    });
                    saveAllData();
                    renderSettingsContent();
                }
            });
            listEl.appendChild(h('div', { className: 'pcb-list-item' }, [
                h('span', { className: 'pcb-list-item-title', textContent: `${grp.name} (${count}词)` }),
                upBtn,
                downBtn,
                editBtn,
                delBtn
            ]));
        });
        settingsPanel.appendChild(listEl);
    }

    function applyPosition(left, top) {
        const maxLeft = Math.max(0, window.innerWidth - (container.offsetWidth || 120));
        const maxTop = Math.max(0, window.innerHeight - (container.offsetHeight || 32));
        const clampedLeft = Math.min(Math.max(0, left), maxLeft);
        const clampedTop = Math.min(Math.max(0, top), maxTop);

        container.style.setProperty('left', `${clampedLeft}px`, 'important');
        container.style.setProperty('top', `${clampedTop}px`, 'important');
        container.style.setProperty('right', 'auto', 'important');
    }

    function keepPanelInViewport() {
        const rect = container.getBoundingClientRect();
        if (rect.right > window.innerWidth || rect.bottom > window.innerHeight) {
            applyPosition(rect.left, rect.top);
        }
    }

    const savedPos = storageGet(POS_KEY, null);
    if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
        applyPosition(savedPos.left, savedPos.top);
    }

    let isDragging = false;
    let hasMoved = false;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    header.addEventListener('mousedown', (e) => {
        if (e.button !== 0 || e.target === settingsBtn) return;
        isDragging = true;
        hasMoved = false;
        const rect = container.getBoundingClientRect();
        dragOffsetX = e.clientX - rect.left;
        dragOffsetY = e.clientY - rect.top;
        e.preventDefault();
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const newLeft = e.clientX - dragOffsetX;
        const newTop = e.clientY - dragOffsetY;
        const rect = container.getBoundingClientRect();
        if (Math.abs(newLeft - rect.left) > 3 || Math.abs(newTop - rect.top) > 3) {
            hasMoved = true;
        }
        applyPosition(newLeft, newTop);
    });

    document.addEventListener('mouseup', () => {
        if (!isDragging) return;
        isDragging = false;
        if (hasMoved) {
            const rect = container.getBoundingClientRect();
            storageSet(POS_KEY, { left: Math.round(rect.left), top: Math.round(rect.top) });
        }
    });

    window.addEventListener('resize', () => {
        const pos = storageGet(POS_KEY, null);
        if (pos) applyPosition(pos.left, pos.top);
    });

    header.addEventListener('click', (e) => {
        if (e.target === settingsBtn) return;
        if (hasMoved) {
            hasMoved = false;
            return;
        }
        const isCollapsed = container.classList.toggle('pcb-collapsed');
        toggleBtn.textContent = isCollapsed ? '+' : '−';
        if (!isCollapsed) keepPanelInViewport();
    });

    clearBtn.addEventListener('click', () => {
        selectionClearedAfterInjection = false;
        selectedRuleIds.clear();
        syncUIState();
    });

    function getSelectedCombinedText() {
        return RULES
            .filter(r => selectedRuleIds.has(r.id))
            .map(r => r.text)
            .join('\n');
    }

    copyBtn.addEventListener('click', async () => {
        const text = getSelectedCombinedText();
        if (!text) return;
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = '已复制';
        setTimeout(() => { copyBtn.textContent = '复制'; }, 1000);
    });

    function findInputElement() {
        const selectors = [
            '#prompt-textarea',
            'div.ProseMirror[contenteditable="true"]',
            'div.ql-editor[contenteditable="true"]',
            'div[data-slate-editor="true"]',
            'textarea[placeholder]',
            '[contenteditable="true"]'
        ];
        for (const sel of selectors) {
            const els = Array.from(document.querySelectorAll(sel));
            const visible = els.find(el => !container.contains(el) && el.offsetParent !== null && el.getBoundingClientRect().height > 15);
            if (visible) return visible;
        }
        return null;
    }

    function setNativeValue(el, value) {
        const valueSetter = Object.getOwnPropertyDescriptor(el, 'value')?.set;
        const prototype = Object.getPrototypeOf(el);
        const prototypeValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
        if (prototypeValueSetter && valueSetter !== prototypeValueSetter) {
            prototypeValueSetter.call(el, value);
        } else if (valueSetter) {
            valueSetter.call(el, value);
        } else {
            el.value = value;
        }
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
    }

    const ZW_START = '\u200B\u200C\u200B';
    const ZW_END = '\u200B\u200D\u200B';

    function updateContentEditable(el, combined) {
        const selection = document.getSelection();
        if (!selection) return false;

        el.focus();
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(true);

        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const firstText = walker.nextNode();
        let hasRuleBlock = false;
        if (firstText?.data.startsWith(ZW_START)) {
            for (let node = firstText; node; node = walker.nextNode()) {
                const end = node.data.indexOf(ZW_END);
                if (end === -1) continue;
                range.setEnd(node, end + ZW_END.length);
                hasRuleBlock = true;
                break;
            }
        }
        if (!combined && !hasRuleBlock) return false;

        // Keep the separator inside the marked range so replacing it leaves the draft intact.
        const text = combined ? `${ZW_START}${combined}\n\n${ZW_END}` : '';
        selection.removeAllRanges();
        selection.addRange(range);
        if (text ? document.execCommand('insertText', false, text) : document.execCommand('delete')) return true;

        range.deleteContents();
        if (text) {
            const fragment = document.createDocumentFragment();
            text.split('\n').forEach((line, index) => {
                if (index) fragment.append(document.createElement('br'));
                fragment.append(document.createTextNode(line));
            });
            range.insertNode(fragment);
        }
        el.dispatchEvent(new InputEvent('input', {
            bubbles: true,
            inputType: text ? 'insertText' : 'deleteContentBackward'
        }));
        return true;
    }

    injectBtn.addEventListener('click', () => {
        const combined = getSelectedCombinedText();
        if (!combined && selectionClearedAfterInjection) return;
        const inputEl = findInputElement();
        if (!inputEl) {
            alert('未找到当前页面的输入框，请先点击一下输入框再试，或点击“复制”后手动粘贴。');
            return;
        }

        if (inputEl.tagName === 'TEXTAREA' || inputEl.tagName === 'INPUT') {
            const blockRegex = new RegExp(`^${ZW_START}[\\s\\S]*?${ZW_END}\\s*`);
            const currentText = inputEl.value.trim().replace(blockRegex, '').trim();
            const ruleBlock = combined ? `${ZW_START}${combined}${ZW_END}\n\n` : '';
            inputEl.focus();
            setNativeValue(inputEl, ruleBlock + currentText);
        } else if (!updateContentEditable(inputEl, combined)) {
            return;
        }

        if (combined) {
            selectionClearedAfterInjection = true;
            selectedRuleIds.clear();
            syncUIState();
        }
    });

    function ensureMounted() {
        const root = document.documentElement;
        if (!root) return;
        injectStyles();
        if (!document.getElementById('prompt-combo-bar')) {
            root.appendChild(container);
            const pos = storageGet(POS_KEY, null);
            if (pos && typeof pos.left === 'number' && typeof pos.top === 'number') {
                applyPosition(pos.left, pos.top);
            }
        }
    }

    ensureMounted();
    setInterval(ensureMounted, 800);
})();
