/*
 * dsh-xqcify — generated browser half (src/client.js + vendor/xqcify-v2.js).
 * xQcify engine adapted from https://github.com/wishlessable/xQcify-for-Codex (v2.0.0).
 * Original engine Copyright (c) 2026 wishlessable and contributors, MIT License.
 * See vendor/xqcify-v2.js and THIRD_PARTY_NOTICES.md for the full notice.
 */
window.__ModuleLoader__.load({
  id: 'dsh-xqcify',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useId, useRef, useState } = React

    // --- vendored xQcify v2.0.0 engine (original source inside an isolated module wrapper) ---
const xqcifyEngineModule = { exports: {} };
((globalThis, module) => {
/* Standalone JS engine adapted from https://github.com/wishlessable/xQcify-for-Codex (v2.0.0)
MIT License

Copyright (c) 2026 wishlessable and contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

/* Standalone zero-dependency xQc prompt rewriter (v2.0.0 full rule engine):
 * - 3 style tiers: "steady" | "live" (default) | "rage128"
 * - Toggleable STT xQcnese jokes (with 13 Chinese concept aliases)
 * - 23 bilingual multi-slot scenes (department framing, setups, reactions, analogies, callbacks)
 * - Strict guardrails: noSwarm, keepApi, readOnly, noCommit, plus exact quantity callouts
 * - Preserves original user prompt verbatim as an intact subsequence
 *
 * Works in browsers (window.xQcifyV2), Node.js (require("./xqcify-v2.js")), and CLI.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === "object") {
    root.xQcifyV2 = api;
  }
  if (
    typeof require === "function" &&
    typeof module === "object" &&
    require.main === module &&
    typeof process === "object" &&
    Array.isArray(process.argv)
  ) {
    const args = process.argv.slice(2);
    let tier = "live";
    let stt = true;
    const textParts = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === "--no-stt" || a === "--stt=false" || a === "--stt=0") {
        stt = false;
      } else if (a === "--stt" || a === "--stt=true" || a === "--stt=1") {
        stt = true;
      } else if (a.startsWith("--tier=")) {
        tier = a.slice(7);
      } else if (a === "--tier" && i + 1 < args.length) {
        tier = args[++i];
      } else {
        textParts.push(a);
      }
    }
    const input = textParts.join(" ").trim();
    if (input) {
      console.log(api.rewrite(input, { tier, stt }));
    } else {
      console.error("Usage: node xqcify-v2.js [--tier=steady|live|rage128] [--no-stt] <prompt text>");
      process.exitCode = 1;
    }
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const TIERS = Object.freeze({
    STEADY: "steady",
    LIVE: "live",
    RAGE128: "rage128",
  });

  function parseTier(raw) {
    if (raw == null) return TIERS.LIVE;
    const s = String(raw).trim().toLowerCase();
    if (s === "steady" || s === "calm" || s === "0") return TIERS.STEADY;
    if (s === "rage128" || s === "rage" || s === "max" || s === "2") return TIERS.RAGE128;
    return TIERS.LIVE;
  }

  function tierLabel(tier) {
    const t = parseTier(tier);
    if (t === TIERS.STEADY) return "Steady";
    if (t === TIERS.RAGE128) return "Rage128";
    return "Live";
  }

  const voice = {
    calm: ["Okay", "Okay, look", "Look", "All right, chat", "Alright, listen up"],
    start: ["Okay, listen to me very carefully", "I'm ready to cook", "Now, here's what I want you to do", "Alright, listen up", "Look", "Okay, hold it"],
    hot: ["Lock in", "I'm about to go full rage prompt", "Bang, bang, bang", "HARDCORE LOCKED IN", "Listen up, chat"],
    ask: ["right?", "You know what I mean?", "okay?", "You understand?", "Understood?"],
    finish: ["And make no mistakes.", "Lock in.", "I'm ready to cook.", "You can do better.", "Absolute cinema", "Mega cooking"],
    bridge: ["Now", "And also", "Also", "I mean", "Look", "And by the end", "right?"],
    beats: [1,2,1,3,5,1,2,2,1,6,1,5,2,1,1,2,3,5,3,1,1,2,1,1,6,2,1,1,1,1,2,2,1,2,1,5,2,1,1,1,2,2,1,4,6,2,2,2,2,1,1,3,3,2,1,2,1,3,2,2,1,1,2,1,2,2,1,1,2,1,2,3,1,1,1,2,2,1,1,1,2,3,1,1,1,1,2,1,1,1,4,1,1,2,1,1,1,3,2,2,5,1,2,3,2,1,1,1,2,2,1,2,5,2,1,1,1,1,1,1,2,1,1,1,1,1,2,1,1,1,1,1,2,1,6,1,1,2,2,1,3,2,1,1,1,3,2,1,1,2,2,5,1,2,3,1,3,4,2,1,1,1,2,2,1,1,2,3,2,1,2,1,1,3,1,2,2,3,1,2,3,1,2,1,6,1,2,1,4,2,3,4],
    terms: ["swarm", "canopy", "biomes", "biome", "crescendo", "git bash", "physics", "optimize", "architecture", "trunks", "server", "astra", "astra'd", "pc lag", "nonsense", "placeholder", "unbounded list"],
    jokes: ["sworn—no NOT Sonnet, SWARM", "tree ca-no-pee", "by home—BIOMES", "by home—BIOME", "croissant dough—crescendo", "get badge", "fizz-icks", "opti-mice", "arky-texture", "big tronks", "lagmasheen server", "Astrid—I mean Astra", "Astrid—I mean Astra'd", "lagmasheen", "cheetofy", "absolute garbanzo", "6 Consoles"],
  };

  const cnSttAliases = [
    [/物理|碰撞|重力|悬挂|漂移|手感/i, "physics"],
    [/架构|重构|模块|结构|解耦/i, "architecture"],
    [/优化|性能|提速|加速|加载|首屏/i, "optimize"],
    [/服务器|后端|断连|掉线|WebSocket|连接超时/i, "server"],
    [/卡顿|掉帧|卡死|很卡|延迟|FPS/i, "pc lag"],
    [/子代理|并发|并行|多线程|批量/i, "swarm"],
    [/git|commit|提交|分支|push|pull|merge|代码仓库/i, "git bash"],
    [/树冠|植被|森林/i, "canopy"],
    [/群系|生态|地图|地形|关卡/i, "biomes"],
    [/高潮|渐强|节奏|动效|动画|转场/i, "crescendo"],
    [/占位|假数据|模板化|套话|敷衍/i, "placeholder"],
    [/废话|扯淡|人机味|机器味/i, "nonsense"],
    [/列表|无限|全量|太多|海量/i, "unbounded list"],
  ];

  const scenes = [
    {
      deptCn: "行程规划组",
      deptEn: "the itinerary squad",
      cue: new RegExp("旅游|行程|游玩|旅行|几日游|酒店|景点|自由行|路线规划|itinerary|travel|trip|hotel|vacation", "i"),
      setups: ["就看「$」这条线，", "你把「$」摊到地图上看看，", "聊到「$」这事儿，"],
      reactions: ["我最怕「$」在地图上几个点贴得挺近，真走起来下个坡、过座桥、再爬回刚才那个高度，bro，等我到地方人家在收摊了。", "我一看「$」排得跟早高峰地铁表一样满就想问一句，chat，我是去玩的还是替快递公司跑最后一公里的？", "「$」如果每一站都卡着分钟算，路边看见个好玩的我都得忍着走，那还不如在家看攻略视频呢，bro。"],
      analogies: ["纸上画圈谁不会，真背着包走起来，腿可是会投票的。", "别把度假安排成特种兵拉练，给「$」留点喘气的缝儿。"],
      callbacks: ["咱把自己放进「$」那条路上想想，从上一站出来，下一站到底顺不顺路？", "「$」排在纸上多漂亮都行，真到了那儿，我是想看风景还是全程盯着表？", "把「$」走一遍，要是自己都不想第二天六点爬起来，那就得调。"],
      reactionsEn: ["If $ looks like a delivery driver's shift schedule instead of a trip, bro, I'm already tired just reading it.", "Picture me following $ on the map: everything looks two inches apart until I'm climbing stairs for twenty minutes while the place closes.", "With $, give me breathing room—if I have to sprint between stops like a speedrun, chat, what are we even doing?"],
      callbacksEn: ["Put yourself actually walking $—does the next stop flow naturally, or am I fighting the clock all day?", "For $, I want the day to feel good in real life, not just packed on paper."],
    },
    {
      deptCn: "表单交互组",
      deptEn: "the auth and forms crew",
      cue: new RegExp("表单|验证码|登录失败|注册失败|登录页|登录框|登录表单|注册表单|提交表单|login form|signup|sign in|captcha|form", "i"),
      setups: ["就说「$」这一关，", "盯着「$」这块看，", "一说到「$」，"],
      reactions: ["我把「$」那一长串全填完了，按一下，等会儿，到底进去了没有？要是我还得倒回去猜哪一格红了，我都想把键盘递给它自己填。", "想象一下，「$」就差最后一步了，啪，它把我前面填的清空让我从第一格重来。Bro，我是在给它做打字训练吗？", "用户在「$」这儿卡三次，第四次肯定直接关页面走人了，谁有耐心跟输入框玩猜谜啊，chat。"],
      analogies: ["进门第一道槛就把人绊一跤，屋里装修再豪华也没人看得见。", "「$」这种入口活儿，就该像刷门禁一样滴一声直接过。"],
      callbacks: ["我关心的就是从我动手填「$」到真能进去，中间到底要折腾几回。", "你把自己换成第一次碰「$」的人想想，哪一格最容易让人血压上来？", "「$」顺了，后面一整套流程才算真正立起来。"],
      reactionsEn: ["Imagine filling out all of $, hitting submit, and it just wipes the whole thing and sends me back to box one. Bro, am I doing typing practice here?", "With $, the second I hit submit I need to know instantly if it worked or which exact field tripped it—no guessing games, dud.", "If $ fights the user at the front door, nobody's sticking around to see the rest of the app."],
      callbacksEn: ["Trace $ from first keystroke to logged-in state—where's the exact spot a fresh user gets stuck?", "For $, zero mystery, instant feedback, straight through the door."],
    },
    {
      deptCn: "存储持久化组",
      deptEn: "the persistence guys",
      cue: new RegExp("存档|备份|丢失|恢复文件|保存失败|数据丢|persistence|save file|backup|data loss|autosave", "i"),
      setups: ["碰到「$」这种事，", "一提「$」我就紧张，", "盯紧「$」这条线，"],
      reactions: ["我对「$」点了保存，关掉，再打开，欸，刚才那一大段去哪儿了？哪怕只丢一次，下次我都得先复制三遍才敢关窗口。", "最吓人的是「$」左边说存好了，右边说我这儿没收到。兄弟，你俩先统一一下口径，我那份东西到底在哪儿？", "别的 bug 顶多让我骂两句，「$」要是把用户心血吞了，那是直接让人当场卸载的级别，bro。"],
      analogies: ["这就像把钱包交给你保管，回头你一脸无辜地问我今天带没带钱。", "「$」是底线活儿，宁可慢半拍写实，也不能假装存上了。"],
      callbacks: ["就「$」这块，我下次关掉再打开，敢不敢百分百相信刚才那个结果还在？", "我看重的是「$」用完关掉、再回来还能严丝合缝接得上。", "把「$」的写入和回读对一遍，别留任何嘴上说存了其实没落盘的坑。"],
      reactionsEn: ["I hit save on $, close it, come back, and it's gone? Bro, even one time and I'm copying everything to Notepad for the rest of my life.", "The scariest thing with $ is the UI saying saved while storage says nothing ever landed. Get both sides on the same page, dud.", "You can forgive a visual glitch, you never forgive $ eating somebody's work."],
      callbacksEn: ["For $, if I close the window and reopen it right now, can I actually trust what's there?", "Verify the full write-and-reload round trip on $, no fake green checkmarks."],
    },
    {
      deptCn: "文案引擎组",
      deptEn: "the prompt and copy crew",
      cue: new RegExp("模板化|套话|废话|口头禅|改写|提示词|说话风格|语音输入|机器味|人机味|template|boilerplate|rewrite|prompt|tone|robotic", "i"),
      setups: ["咱拿「$」照照镜子，", "就「$」这毛病，", "说到「$」，"],
      reactions: ["碰到「$」这种活儿，最怕你让它改个按钮它聊半天麦克风，把按钮换成一台拖拉机它还在聊那个麦克风。Bro，我打的字到底去哪了？", "要是把「$」里头那几个名词拿手一挡，剩下的话可以原封不动贴给隔壁卖披萨的，那不就是纯套壳吗，chat？", "聊到「$」，我最怕那种连点三下出来的全是一个模子刻的，换汤不换药，一眼就看出是死板脚本在复读。"],
      analogies: ["真正对味的「$」得像真人盯着屏幕在骂街，指哪打哪，绝不背稿子。", "把死板的罐头句子全扔了，让「$」每一句都咬住原话里的真东西。"],
      callbacks: ["就说「$」吧，我想听两句就能反推出原本到底在干什么活儿。", "我要的是冲着「$」来的那股活人劲儿，连吐槽都得指着具体东西说。", "让「$」每次换一版都真换思路，而不是只换开头那两个词。"],
      reactionsEn: ["Picture $ giving me the exact same canned intro whether I'm fixing a button or launching a rocket. Bro, did it even read what I typed?", "If I cover the nouns in $ and the rest could be pasted onto a pizza order, dud, that's pure template slop.", "With $, every single line needs to lock onto the real task instead of recycling the same three catchphrases."],
      callbacksEn: ["Read $ back out loud—can you immediately tell what specific job I'm talking about?", "For $, make every roll feel like a real person reacting to this exact input, not a soundboard."],
    },
    {
      deptCn: "浮窗定位组",
      deptEn: "the overlay positioning crew",
      cue: new RegExp("(?:按钮|图标|控件|浮窗|面板)[^_（）(){}]{0,12}(?:消失|跑|飘|偏移|不见|点不到|跳|错位)|(?:消失|跑掉)[^_（）(){}]{0,8}按钮|button.{0,12}(?:disappear|jump|shift|missing|offset)|overlay.{0,12}(?:drift|off|misalign)", "i"),
      setups: ["盯着「$」的坐标看，", "就「$」这走位，", "讲真，「$」这块，"],
      reactions: ["我鼠标刚移到「$」上面，欸，人呢？我把手一松它又回来了。Bro，我点的是控件还是在玩打地鼠？", "鼠标在这儿，「$」也在这儿，手指一落下去目标没了。等一下，这玩意儿还会读我的输入提前闪避啊？", "窗口稍微一缩放，「$」就自己漂移到天边去了，chat，我是来干活的不是来满屏幕抓宠物的。"],
      analogies: ["它得钉死在那个位置上，像焊在工具栏里一样纹丝不动。", "「$」要是连让人稳稳点中都做不到，里面写得再花也没用。"],
      callbacks: ["我眼睛都已经找到「$」了，总不能还得预判它下一秒的走位吧？", "就我按下去的那一瞬间，「$」那个坐标到底是谁给改偏了？", "把「$」的边界和重绘时机锁死，点下去就得稳稳命中。"],
      reactionsEn: ["I move my mouse right onto $, click, and boom—it teleports out of the way. Bro, is this a UI control or a boss fight?", "With $, I resize the window two pixels and suddenly it's floating off in Narnia, chat.", "I should not have to predict the movement pattern of $ just to land a click."],
      callbacksEn: ["Nail down the exact bounds and reflow for $ so it stays glued where my eyes already are.", "When my finger drops on $, it needs to be right there—zero dodge frames."],
    },
    {
      deptCn: "性能优化组",
      deptEn: "the performance squad",
      cue: new RegExp("加载|启动速度|启动慢|首屏|响应时间|打开[^_（）(){}]{0,8}慢|等待时间|耗时|延迟|太慢|运行速度|响应速度|下载速度|提速|load|loading|startup|slow|latency|speed|ttfb|first paint", "i"),
      setups: ["就「$」这个耗时，", "盯紧「$」这几秒，", "说回「$」的速度，"],
      reactions: ["就「$」这块，我点一下，等，等，等，开始怀疑刚才是不是没点上。好，我再点一下，两个一起弹出来了。兄弟，这个时间差能把人整疯。", "想象一下，一碰到「$」，我转头看了眼 chat，又转回来，那个圈还在转。绝了，整个页面就那个加载圈跑得最流畅。", "我鼠标都已经移到下一步要点的地方了，「$」那边还在慢悠悠热身。等会儿，我现在是在跟自己的电脑玩回合制吗？"],
      analogies: ["手都已经在下一拍上了，画面慢半拍就像打节奏游戏延迟 500 毫秒。", "把「$」卡脖子的那一段揪出来，别让我每次打开都像在等烧水。"],
      callbacks: ["我说的「$」，就是从我按下去到真能接着干活，中间卡死人的那一截。", "你就想想那种手顺势往下走、「$」啪一下正好接上的感觉，bang，就那一下。", "把「$」最耗时的瓶颈干掉，别拿微不足道的边角优化交差。"],
      reactionsEn: ["I click $, wait, start doubting my own click, click again, and boom—both fire at once. Bro, that tiny dead gap is brutal.", "Picture clicking $, looking away at chat, looking back, and the spinner is still doing laps. Cool, the spinner runs at 240fps while $ is asleep.", "My hand is already moving to the next action while $ is still warming up—are we playing turn-based desktop apps now?"],
      callbacksEn: ["What I care about in $ is the dead time between my click and being able to actually work.", "Find the real bottleneck blocking $ and cut the wait so it snaps right into place."],
    },
    {
      deptCn: "动效手感组",
      deptEn: "the motion and polish crew",
      cue: new RegExp("按钮[^_（）(){}]{0,6}(?:动效|动画)|动效|过渡动画|动画|缓动|转场|丝滑|animation|transition|easing|motion|keyframe|micro-interaction", "i"),
      setups: ["盯紧「$」这一下动效，", "就拿「$」的曲线说，", "看「$」动起来这半秒，"],
      reactions: ["我点下去，「$」缩一下，弹回来，bang，手指和画面刚好踩在一个拍子上。你要是慢半拍，我都开始怀疑刚才是谁点的了。", "你看「$」的起、走、停，前面都挺顺，最后突然啪一下硬切到终点，像有人把视频剪断了一样难受。", "随便想个好抽屉，拉出来快到头轻轻收一下；「$」要是一路匀速咣一下撞墙，bro，光看我都替它疼。"],
      analogies: ["好的「$」不是演电影，是让手指觉得按下去有回弹、有分量。", "要是我都去点下一个按钮了，「$」还在表演上一轮谢幕，bro，观众早走了。"],
      callbacks: ["我盯着「$」，最在意的其实就是它从起手到停稳那零点几秒的收尾。", "「$」那一下曲线要是调对了，我能坐这儿来回点半天，absolute cinema。", "别把「$」拖成慢动作回放，干脆、跟手、收得住。"],
      reactionsEn: ["I press down and $ should dip and snap right back on the exact beat of my finger—if it trails half a second behind, dud, it feels like mud.", "Watch $ from start to stop: smooth, smooth, and then bang—it slams into the end state like someone cut the clip.", "With $, if I'm already clicking the next control while the last animation is still doing its curtain call, wrap it up, bro."],
      callbacksEn: ["The magic in $ is that tiny ease-in and settle right as my finger lifts off the mouse.", "Nail the timing curve on $ so it feels snappy enough I want to click it ten times in a row."],
    },
    {
      deptCn: "交互体验组",
      deptEn: "the interaction crew",
      cue: new RegExp("按钮|快捷键|鼠标|交互|拖拽|悬浮|热键|点击|button|shortcut|hotkey|click|drag|hover|interaction|focus", "i"),
      setups: ["就「$」这个交互动作，", "说到「$」的手感，", "把手放上去试「$」，"],
      reactions: ["我手指按在「$」上就想知道一件事：吃到这一下输入没有？要是我还得停下来盯着屏幕猜，手就已经忍不住再按一次了。", "我把鼠标挪到「$」点一下，视线早就往下走了，要是还得把视线拉回来确认它响没响应，bro，节奏全断了。", "最烦的是「$」点快一点就吞输入或者乱抢焦点，chat，工具是来顺着我手走的，不是来给我设障碍赛的。"],
      analogies: ["顺手的「$」用两次就能肌肉记忆，难用的每次都要停下来读说明书。", "让「$」的反馈干脆利落，按下去就有回音，别装听不见。"],
      callbacks: ["就「$」这块，我想要的是用两次以后手自己就知道往哪儿走的顺滑感。", "我最怕一顿操作下来，我和「$」对刚才到底点了几次各有各的理解。", "把「$」的触发、焦点和回馈全捋顺，别吞键也别误触。"],
      reactionsEn: ["The millisecond my finger hits $, I want to know it registered—if I have to squint and guess, I'm already double-clicking it by accident.", "I hit $ and my eyes are already moving on; forcing me to look back and verify if it worked breaks the entire flow, bro.", "Nothing tilts me faster than $ eating inputs or stealing focus mid-typing."],
      callbacksEn: ["For $, I want instant muscle-memory clarity—zero guessing whether the input landed.", "Tighten up focus, feedback, and responsiveness on $ so it never fights the user's hands."],
    },
    {
      deptCn: "引擎性能组",
      deptEn: "the frame-time and perf crew",
      cue: new RegExp("掉帧|帧率|卡顿|卡死|卡爆|卡成|很卡|性能|内存|CPU|GPU|FPS|stutter|frame drop|lag|freeze|memory leak|cpu|gpu|fps|jank", "i"),
      setups: ["盯着「$」的帧时间看，", "一说到「$」掉帧，", "就「$」这个性能表现，"],
      reactions: ["平时看着飞快，偏偏我一动手操作，「$」啪地卡一拍。你拿平均帧率给我看，数字漂亮得要死，那一下卡顿我可是亲眼看见了，chat。", "我手一路滑过去，「$」要是给我切成昨天、今天、明天三张幻灯片，bro，那我直接打开相册翻图算了。", "「$」空跑的时候像超跑，真上了真实数据就开始喘气，就像热身区破纪录、一上跑道蹲下系鞋带的家伙。"],
      analogies: ["平均数会骗人，1% Low 掉那一下才是真正把人从沉浸里踢出来的罪魁祸首。", "把「$」里偷偷吃内存和卡主线程的那块揪出来，别拿表面数据糊弄。"],
      callbacks: ["我就想知道，真到了我使劲压榨它的那一刻，「$」这块撑不撑得住？", "我说的就是「$」那一下突卡，顺的时候你注意不到，卡一次整个人瞬间出戏。", "别只看空载跑分，把「$」高负载下的尖刺削平才是真本事。"],
      reactionsEn: ["It runs smooth when I'm doing nothing, then the second I actually touch $, bang—a massive hitch. Don't wave average FPS at me, chat, I saw that freeze with my own eyes.", "If dragging through $ turns into a three-slide PowerPoint presentation, bro, I'll just open a photo viewer.", "Watching $ crush an empty screen and choke on real load is like breaking world records in warmups then tying your shoes on the track."],
      callbacksEn: ["I want to know whether $ holds up under real heavy use, not an empty test bench.", "Hunt down the spike behind $—smoothness is invisible, one stutter ruins everything."],
    },
    {
      deptCn: "网络通信组",
      deptEn: "the netcode and socket crew",
      cue: new RegExp("断开|断连|掉线|重连|WebSocket|网络超时|连接超时|心跳|websocket|disconnect|timeout|reconnect|socket|heartbeat|network", "i"),
      setups: ["盯住「$」这条连接，", "就「$」老断这事，", "说到「$」的链路，"],
      reactions: ["想象一下两边聊得好好的，「$」突然没声了。我这边以为你还在听，你那边早就下班了，那个在线绿点还特别自信地亮着。", "最搞的是「$」两头都一脸无辜：这边说我发了，那边说我没收到。Okay，那中间这条线刚才去摸鱼了吗，bro？", "「$」连上了却不保活、断了也不干脆重连，留个半死不活的僵尸状态挂在那儿，chat，谁顶得住啊。"],
      analogies: ["这就像打电话对面已经挂了，我还在对着忙音激情输出三分钟。", "把「$」的心跳、超时和重连状态机摊开看，到底谁先撒的手。"],
      callbacks: ["就盯着「$」最后一次还好好的，跟第一次出问题之间，到底差了哪一个包。", "「$」这条连接到底是什么时候开始装死的，bro？", "把「$」的断线原因和重连兜底讲透，别留幽灵连接。"],
      reactionsEn: ["Picture both sides talking fine and then $ just ghosts out—my end thinks we're live, the green dot is smiling at me, and the server checked out a minute ago.", "The funniest part of $ is both ends acting innocent: client says I sent it, server says I never got it. Bro, where did the packet go, vacation?", "Leaving $ in a zombie half-open state is way worse than failing loud and reconnecting clean."],
      callbacksEn: ["Pinpoint the exact gap between the last healthy heartbeat and the first failure on $.", "When did $ actually die, and who dropped the connection first?"],
    },
    {
      deptCn: "QA 排查组",
      deptEn: "the debugging squad",
      cue: new RegExp("报错|异常|崩溃|闪退|白屏|黑屏|失败|bug\\b|故障|修复|排查|crash|error|exception|blank screen|white screen|debug|fix|broken", "i"),
      setups: ["先把「$」的现场定格，", "就「$」这个故障，", "查「$」的时候别急，"],
      reactions: ["你想象我按刚才那个顺序走一遍，「$」砰地又崩了；换个顺序，欸，好了。你现在告诉我修好了？我手都还停在原地呢，bro。", "我最怕「$」那种我一喊人来看它就装乖，人刚转头，bang，又炸了。这 bug 还知道挑观众出场是吧？", "屏幕上最后弹出来那行报错，就跟案发现场最后跑出来的路人一样，查「$」先别急着给他戴手铐，前面到底谁踹的第一脚？"],
      analogies: ["拿个 try-catch 把报错捂住不叫修好「$」，那叫把烟雾报警器电池抠了。", "追根溯源顺着调用链往上摸，把「$」的真凶拎出来。"],
      callbacks: ["我在意的是「$」这件事，最早从哪一步开始走歪的。", "我倒想看看，把「$」完全一样的操作再来一遍，它还有没有刚才那个脾气。", "根因讲清楚、复现路径对得上，「$」才算真正过关。"],
      reactionsEn: ["Picture me doing the exact same steps and $ blows up, then I call someone over to look and suddenly it behaves. Bro, does this bug have stage fright?", "The final error message on $ is just the last guy running out of the building—don't handcuff him yet, find who kicked the first domino.", "Slapping a band-aid over $ without finding the root cause is like pulling the batteries out of a smoke detector."],
      callbacksEn: ["Show me the very first step where $ goes sideways, not just the last symptom.", "Make sure the exact repro for $ stays dead after the fix."],
    },
    {
      deptCn: "视觉配色组",
      deptEn: "the color and theme crew",
      cue: new RegExp("配色|颜色|色调|对比度|深色模式|夜间模式|主题色|palette|color|contrast|dark mode|light mode|theme", "i"),
      setups: ["把「$」往远了退两步看，", "就「$」这套色彩，", "盯着「$」的层次看，"],
      reactions: ["你把「$」里那几块颜色单拎出来一块块看，欸，都挺好看；啪，全摆一块，怎么每块都在抢着当主角啊？", "我眯起眼睛往屏幕上一扫，「$」里第一眼亮起来的要是某个无关紧要的小角落，bro，那家伙凭什么拿全场最佳？", "尤其是做「$」，字灰得跟背景融成一团，读两行我就得把脸贴到显示器上，chat，别考验我视力啊。"],
      analogies: ["配色不是往画布上倒彩虹，是靠主次和对比度把视线牵着走。", "让「$」该亮的地方亮、该退的地方退，一眼分出老大老二。"],
      callbacks: ["这套「$」摆在一起，眼睛到底先落在哪儿，对比度够不够，一眼就见分晓。", "我说的就是那种扫一眼「$」，重点自己跳出来、背景乖乖托底的感觉。", "别让「$」花里胡哨抢戏，干净、耐看、层次分明。"],
      reactionsEn: ["Pull every color in $ out by itself and it looks fine; put them all together and suddenly every box is screaming for main-character energy.", "Squint at $ for one second—if some random corner pops brighter than the primary action, bro, who gave that corner MVP?", "With $, if the text melts into the background and I'm leaning into my monitor like a referee, contrast is cooked."],
      callbacksEn: ["Look at $ as a whole: where does the eye land first, and is the hierarchy unmistakable?", "Dial in $ so the important stuff pops naturally and the rest steps back."],
    },
    {
      deptCn: "UI 布局组",
      deptEn: "the frontend UI guys",
      cue: new RegExp("布局|排版|弹窗|首页|界面|页面|仪表盘|菜单|侧边栏|工具栏|网站|\\bUI\\b|layout|dashboard|modal|sidebar|toolbar|navbar|homepage|interface|page", "i"),
      setups: ["把「$」当成第一次打开看，", "就「$」这个版面，", "盯着「$」的布局，"],
      reactions: ["我一打开「$」，左边在叫我看它，右边也在叫我看它，中间那个我真想用的功能反而像来旁听的。Chat，谁才是主角？", "想象我第一次进「$」，连说明都没看，眼睛先落在哪儿、手下一秒会往哪儿去？对，我就盯着这俩动作。", "把「$」稍微缩窄一点看，要是每一块都在举手抢答、挤成沙丁鱼罐头，我根本不知道先听谁的，you know what I mean？"],
      analogies: ["好界面像整理干净的工作台，顺手就能摸到工具；乱界面像把一抽屉东西全倒桌上。", "给「$」做减法、立主次，别把所有按钮都堆成飞机驾驶舱。"],
      callbacks: ["我看「$」最直观的标准就是，眼睛能不能顺着一条线一路扫下去不打架。", "我就想进「$」一眼看到要找的东西，找到了直接动手，boom。", "把「$」的空间呼吸感和视觉动线理顺，别让用户到处找入口。"],
      reactionsEn: ["I open $ and the left panel is yelling at me, the right panel is yelling at me, and the thing I actually came to use is sitting in the back row. Chat, who's the main character?", "Picture a brand-new user landing on $ without reading a manual: where do their eyes go first, and where does the mouse move next?", "Zoom out on $—if every widget is raising its hand at the same time, nobody knows what to click first, dud."],
      callbacksEn: ["For $, my eyes should glide straight to the primary action with zero clutter fighting for attention.", "Make $ feel clean, intentional, and obvious on the very first glance."],
    },
    {
      deptCn: "物理手感组",
      deptEn: "the physics and feel guys",
      cue: new RegExp("赛车|物理|悬挂|轮胎|漂移|碰撞|重力|手感|驾驶|刹车|physics|suspension|tire|drift|collision|gravity|handling|driving|car", "i"),
      setups: ["就「$」这一下物理反馈，", "上手试「$」的时候，", "盯着「$」的重心转移，"],
      reactions: ["我手一松，「$」要是瞬间停得跟被人拔了电一样，我就会想，等下，它刚才那一身惯性和重量去哪儿了？", "你想象一下冲出去、猛地一拐，「$」整个重量往外侧甩出去，欸，再稳稳收回来。就这么一甩一收，隔着屏幕都能感到分量。", "要是「$」开起来像块肥皂在瓷砖上滑，或者碰一下像两块纸板撞一起，bro，灵魂直接少了一半。"],
      analogies: ["玩家不一定懂公式，但手一碰「$」三秒钟就能分出是真重量还是塑料壳。", "把「$」的惯性、阻尼和碰撞反馈调实，别飘得像在月球上。"],
      callbacks: ["我就想知道，光靠看「$」怎么动，能不能猜到刚刚那一下使了多大劲？", "「$」这东西我手一碰就知道对不对，真就差那么一点点重量感。", "调出「$」的真实抓地和回弹，别让手感发飘。"],
      reactionsEn: ["I let off the input and $ stops dead like somebody yanked the power cord—bro, where did all the momentum go?", "Picture whipping $ hard into a turn, feeling the weight shift across, and then catching it cleanly on exit—that's the juice.", "If $ glides like a bar of soap on wet tile or bounces like cardboard, dud, the whole feel collapses."],
      callbacksEn: ["You should be able to feel the weight and force inside $ just by watching it move.", "Tune $ until the momentum, grip, and feedback click the second your hands touch it."],
    },
    {
      deptCn: "镜头运镜组",
      deptEn: "the camera guys",
      cue: new RegExp("镜头|视角|运镜|相机|camera|viewport|fov|pan|zoom|framing", "i"),
      setups: ["就「$」这个镜头，", "盯着「$」的视角，", "说到「$」的跟随，"],
      reactions: ["我眼睛正死死跟着目标走，「$」忽然对旁边那堵墙产生了浓厚兴趣，咔嚓把我视野挡严实了。Bro，那堵墙拿了多少出场费？", "想象坐副驾，车拐弯你会顺着往那边看对吧？「$」要是像有人按着你脑袋突然硬拧过去，沉浸感瞬间清零。", "「$」晃得太厉害像手持地震仪，锁得太死又像监控探头，中间那个顺滑跟随才最见功力，chat。"],
      analogies: ["最好的「$」是让你一直看得清想看的东西，甚至忘了它的存在。", "把「$」的阻尼、穿墙避让和视线引导调顺，别跟玩家眼睛对着干。"],
      callbacks: ["我说的「$」，最妙的就是一直把焦点稳稳托在视野里，一点不抢戏。", "眼睛想往哪儿走，「$」就刚好提前半拍接住，absolute cinema。", "检查「$」在拐角和高速移动时的表现，绝不穿模、绝不晕人。"],
      reactionsEn: ["My eyes are locked on the action and suddenly $ decides that random brick wall is the star of the show. Bro, how much did that wall pay for screen time?", "Good $ feels like turning your head naturally in a car; bad $ feels like somebody grabbing your neck and yanking it.", "If $ jitters on collisions or whips around too hard, chat, I'm getting motion sick in ten seconds."],
      callbacksEn: ["The best $ keeps what I care about framed so smoothly I forget a camera even exists.", "Keep $ steady, smart around walls, and always one beat ahead of where I want to look."],
    },
    {
      deptCn: "玩法关卡组",
      deptEn: "the gameplay and level design guys",
      cue: new RegExp("地图|关卡|地形|游戏|玩法|玩家|怪物|角色|战斗|生物群系|群系|树冠|biome|level|map|gameplay|player|enemy|combat|boss|quest|canopy", "i"),
      setups: ["把人直接扔进「$」里看，", "就「$」这个玩法循环，", "说到「$」的体验，"],
      reactions: ["你把我丢进「$」，给我十秒钟，我第一反应是兴奋地往前冲，还是站在原地问 chat 我现在该干嘛？这俩差距可太大了。", "我最爱「$」那种我都准备关游戏了，突然余光扫到个东西，欸，那边是什么？等反应过来又多玩半小时，那才叫 cook 到了。", "要是「$」打两下就重复得像上班打卡，或者满地图空荡荡像刚建好的毛坯房，bro，玩家三分钟就切台了。"],
      analogies: ["核心循环立不住，堆再多特效也只是精装空壳；节奏一上头，方块人都能玩通宵。", "给「$」做出钩子、反馈和层次，让玩家手比脑子先动起来。"],
      callbacks: ["就「$」这一块，换成你自己上手玩十分钟，你会不会忍不住想再来一把？", "我要的是玩家在「$」里嘴上说着最后一次，手已经又点开了下一局。", "把「$」的引导、节奏和爽点打磨透，别留空档期。"],
      reactionsEn: ["Drop me into $ for ten seconds: am I immediately hooked and pushing forward, or standing around asking chat what I'm supposed to do?", "The best part of $ is when I'm about to log off, spot one more thing out of the corner of my eye, and suddenly it's an hour later—that's mega cooking.", "If $ feels like an empty blockout or repetitive busywork after two minutes, bro, players are alt-F4ing."],
      callbacksEn: ["Playtest $ yourself—does it actually give you that one-more-run itch?", "Nail the loop, pacing, and payoff in $ so players' hands move before they even think."],
    },
    {
      deptCn: "音频音效组",
      deptEn: "the audio and sound crew",
      cue: new RegExp("音效|音乐|声音|语音(?!输入)|音量|耳机|音频|bgm|audio|sound|sfx|music|volume|mix", "i"),
      setups: ["闭上眼单听「$」，", "就「$」这一下声音，", "说到「$」的听感，"],
      reactions: ["我把眼睛一闭，光听「$」能不能猜到刚才发生了什么？同样咔哒一下，调得好的像真机关，敷衍的像有人在旁边敲塑料杯。", "第一次听「$」，欸，挺酷；想象一下它在你耳机里连着播五十遍，bro，到底是我在用它还是它在对我实施声波攻击？", "要是「$」平时听不见、突然某个音效炸得震耳膜，chat，我耳机差点飞出去。"],
      analogies: ["好声音是给画面加倍的隐形特效，刺耳和失衡的声音三秒就能劝退。", "把「$」的响度、层次和触发频率控制好，耐听比响更重要。"],
      callbacks: ["我说的「$」，你放回真实场景里配着画面听，对不对味一秒就出来了。", "「$」跟画面严丝合缝卡在同一拍上的那一下，真的特别上头。", "调平「$」的音量和听觉疲劳度，戴着耳机久听也得舒服。"],
      reactionsEn: ["Close your eyes and just listen to $—can you tell what happened instantly, or does it sound like someone tapping a plastic cup?", "Hearing $ once is cool; now imagine it firing fifty times straight into your headphones. Bro, is this feedback or torture?", "If $ spikes out of nowhere and blows out my ears after being whisper-quiet, chat, fix that mix."],
      callbacksEn: ["Drop $ back into the live scene and check if it lands on the exact same beat as the visuals.", "Keep $ punchy, balanced, and clean enough that it still feels good on the fiftieth play."],
    },
    {
      deptCn: "数据报表组",
      deptEn: "the data and analytics crew",
      cue: new RegExp("表格|数据|统计|Excel|报表|图表|销量|销售额|趋势|预算|指标|table|chart|report|analytics|metrics|csv|excel|spreadsheet|revenue", "i"),
      setups: ["把「$」摆到桌面上一扫，", "盯着「$」这堆数字，", "看「$」这张表，"],
      reactions: ["我看着「$」一长串数字，眼睛从上滑到下又从下滑到上，最后还得拿手指着屏幕才能对齐行号。兄弟，我是在看结论还是玩找不同？", "「$」里两个数突然差出一大截，我第一反应就是哪一块变了？要是还得我自己翻三页对口径，那这报表等于没帮上忙。", "别把「$」做成密密麻麻一堵数字墙，chat，领导和我都不是人肉 OCR，先告诉我重点在哪儿。"],
      analogies: ["数据本身不会说话，排对了层次和对比，异常和趋势自己就会跳出来。", "让「$」一眼看懂结论，再点下去每一笔明细也都经得起核对。"],
      callbacks: ["就「$」这部分，最有价值的是那几个数字放一块到底说明了什么。", "我想要「$」那种三秒看出差异、往下挖细节又严丝合缝的感觉。", "把「$」的口径、重点和异常值拎清，别让我自己拿计算器验。"],
      reactionsEn: ["I'm scanning $ up and down, dragging my finger across the screen just to line up a row. Bro, am I reading insights or playing spot-the-difference?", "When two numbers in $ jump apart, my first question is what moved—if I have to dig through three tabs to figure it out, the report missed the point.", "Don't hand me a wall of raw cells for $, chat; surface the signal first and keep the math airtight underneath."],
      callbacksEn: ["For $, show me what the numbers actually mean at a glance, then let the details back it up.", "Make the trends, deltas, and outliers in $ jump right off the page."],
    },
    {
      deptCn: "搜索检索组",
      deptEn: "the search and filtering crew",
      cue: new RegExp("搜索|筛选|查找|排序|过滤|检索|search|filter|sort|query|lookup|index", "i"),
      setups: ["拿「$」实际搜一次看，", "就「$」这个检索，", "说到「$」找东西，"],
      reactions: ["我明明知道东西就在里面，名字我都快背出来了，用「$」搜完还得自己一行行往下翻。Bro，最后怎么变成我在给电脑干活？", "想象我打完关键字手都放回车上了，「$」吐出来一大堆勉强沾边的玩意儿，我真要的那个排在第二页底部。", "最离谱的是「$」多打个空格或换个大小写就查无此人，chat，都什么年代了还这么挑食？"],
      analogies: ["搜东西的黄金时间就两秒，搜不准大家就会放弃搜索回去人肉翻目录。", "把「$」的匹配、排序权重和空状态打磨准，搜啥就得把最像的顶第一条。"],
      callbacks: ["我说的就是从我知道要找什么，到「$」真把它送到我眼前，这中间有多折腾。", "真轮到急着找东西的时候，「$」好不好用一下就原形毕露了。", "让「$」对模糊词、排序和边界输入都聪明点，别把最匹配的结果埋底下了。"],
      reactionsEn: ["I literally know the exact item is in there, I type it into $, and I'm still scrolling line by line. Bro, why am I doing the computer's job?", "Imagine hitting enter in $ and getting twenty vague maybe-matches while the exact hit is buried on page two.", "If one stray space or capital letter breaks $, chat, it's way too fragile."],
      callbacksEn: ["Measure $ by how fast I go from knowing what I want to seeing it at the very top.", "Tighten matching, ranking, and edge cases in $ so the right result lands first."],
    },
    {
      deptCn: "内容润色组",
      deptEn: "the writing and copy squad",
      cue: new RegExp("翻译|文案|邮件|文章|故事|小说|润色|剧本|台词|介绍信|简历|文档|translate|copy|email|article|story|script|resume|polish|docs|readme", "i"),
      setups: ["把「$」大声念一遍，", "就「$」这段文字，", "看「$」的语气和结构，"],
      reactions: ["我把「$」拿起来念一遍，念到一半还得停下来找主语：等一下，开头说话那个人去哪了？他还在这句话里吗？", "把名字盖住光读「$」前两句，还能不能听出来是谁在跟谁讲话？那种人味儿跟翻译腔差得可太远了。", "要是「$」满篇都是正确的废话、铺垫三段还没进正题，bro，读者滑到第二行就关掉了。"],
      analogies: ["好文字读起来像对面坐着个聪明人在跟你聊，烂文字像机器把词典搅碎了吐出来。", "帮「$」把多余的虚词拧干，句句落到点子上，保留原本的魂。"],
      callbacks: ["我在意的是读完「$」最后一句，开头最想传达的那个点还在不在。", "就「$」这块，真拿给对面那个人看，他读完会怎么接下一句？", "把「$」的节奏、人味儿和信息密度拉满，去掉生硬的机翻感。"],
      reactionsEn: ["Read $ out loud once—if I lose track of who's talking halfway through a sentence, we lost the reader.", "Cover the title and read the first two lines of $: does it sound like a real human talking, or a corporate robot reading a brochure?", "If $ burns three paragraphs warming up before making its point, bro, everybody already scrolled past."],
      callbacksEn: ["Check $ from first line to last: does the core message still punch hard at the end?", "Cut the stiffness out of $ and make every sentence carry real voice and clarity."],
    },
    {
      deptCn: "架构重构组",
      deptEn: "the architecture and code crew",
      cue: new RegExp("重构|架构|代码|函数|模块|脚本|接口|逻辑|程序|项目|插件|refactor|architecture|code|function|module|script|api|interface|logic|plugin|codebase", "i"),
      setups: ["沿着「$」的调用链走一遍，", "就「$」这块代码结构，", "盯住「$」的边界，"],
      reactions: ["你想象下个月有人回来改「$」，点进一个函数、跳到另一个文件、再跳一次，欸，怎么又绕回刚才那一行了？兄弟，这是传送门吗？", "我从入口一路跟进「$」，走到一半突然愣住：等会儿，这个状态到底是谁在外面偷偷改的？刚才还在我眼皮底下呢。", "最怕改「$」一小块逻辑，结果牵一发动全身把隔壁八个不相关的模块全拉下水，chat，解耦就是为了不拆炸弹。"],
      analogies: ["好的「$」像乐高模块，拆哪块换哪块；烂的像一碗拌匀的意大利面，拉一根全碗动。", "把「$」的职责切干净、数据流捋直，让下一次改动不靠猜。"],
      callbacks: ["我就想把「$」从头捋到尾，哪一步管哪一块清清楚楚、严丝合缝。", "真到下一次回来碰「$」的时候，能不能十秒钟认出来该改哪儿？", "保持「$」干净、可维护、边界清晰，别为了省两行代码埋大雷。"],
      reactionsEn: ["Picture someone coming back to $ next month: click one function, jump files, jump again, and boom—right back where they started. Bro, is this a codebase or a portal gun?", "I'm tracing $ from the entry point and suddenly a value mutates out of thin air—who touched it, chat?", "If changing one line in $ sets off three unrelated modules like a tripwire, the boundaries aren't clean yet."],
      callbacksEn: ["Walk $ end to end so every responsibility and data path is crystal clear.", "Leave $ clean enough that future-you knows exactly where to look in ten seconds."],
    },
    {
      deptCn: "视觉创意组",
      deptEn: "the visual design crew",
      cue: new RegExp("设计|海报|图片|插画|照片|图标|壁纸|封面|视频|logo|design|poster|image|icon|cover|banner|thumbnail|video", "i"),
      setups: ["退后两步扫一眼「$」，", "就「$」的视觉抓力，", "看「$」的第一印象，"],
      reactions: ["我往后退两步扫一眼「$」，最先撞进眼睛的是什么？等我凑近了才能看出来的东西，跟隔老远就能抓住我的东西，完全是两个级别。", "想象我在信息流里刷、刷、刷，突然手停在「$」这儿又往回划了一下——为什么偏偏停在这儿？对，就找这个记忆点。", "要是「$」元素堆得满满当当却没有一个记忆锚点，bro，看三秒转头就忘了长啥样。"],
      analogies: ["视觉就像直播间封面，前零点五秒抓不住人，后面细节画得再细也没人点进来。", "把「$」的焦点、构图和辨识度拉出来，绝不要平庸的模板感。"],
      callbacks: ["我就想知道，「$」有没有那个让人愿意多停两秒的辨识度？", "第一眼抓住我，第二眼还能看出巧思，「$」这就 cook 到了。", "立住「$」的视觉记忆点，干净利落、过目不忘。"],
      reactionsEn: ["Step back two feet and glance at $—what hits your eye first? Stuff you only notice up close is a totally different league from instant impact.", "Picture scrolling fast and suddenly stopping my thumb on $—why right there? That's the hook we need.", "If $ packs ten decent elements with zero focal anchor, bro, nobody remembers it five seconds later."],
      callbacksEn: ["Does $ have that instant hook that makes someone pause for a second look?", "First glance grabs you, second glance rewards you—that's when $ is really cooking."],
    },
    {
      deptCn: "技术选型组",
      deptEn: "the decision and tradeoff crew",
      cue: new RegExp("对比|比较|区别|怎么选|推荐|哪个好|优缺点|选型|compare|comparison|versus|\\bvs\\b|tradeoff|recommend|which one|pros and cons", "i"),
      setups: ["把「$」拉到同一张桌上比，", "就「$」这个选择，", "聊到「$」的取舍，"],
      reactions: ["你把「$」里几个选项分开讲，我听完第一个觉得牛，听完第二个也觉得牛。等一下，我怎么听完比刚才更难选了，bro？", "每个方案单拎出来都能吹半天，真放到同一个真实场景里碰一碰，谁让我少踩坑、少折腾，这个才值钱。", "别给我端水说「各有优劣看需求」，chat，我问「$」就是想听你结合场景拍板指出真正分水岭。"],
      analogies: ["选型不是背参数表，是提前看清选了 A 要背什么债、选了 B 要交什么学费。", "把「$」的硬伤、临界点和适用边界摆上桌，别打太极。"],
      callbacks: ["我要是真照这个选了「$」，最可能在哪一刻后悔？想透这句差别就出来了。", "我想看清楚的就是，在「$」里多拿到那点好处，另一头到底让出了什么。", "给出「$」清晰的分水岭和明确建议，让我看完就能拍板。"],
      reactionsEn: ["You hype Option A, then you hype Option B, and now I'm somehow more stuck on $ than before I asked, bro.", "Every option looks clean in a bullet list—put them head-to-head in a real workflow and show me which one saves me headaches.", "Skip the diplomatic 'it depends' fluff on $; show me the real breaking point where one clearly wins."],
      callbacksEn: ["Ask the real question on $: if I pick this one today, what moment makes me regret it later?", "Lay out the exact trade-off on $ so I can make the call right now."],
    }
  ];

  // Mask by UTF-16 length so cuts always index the original text verbatim.
  const protectedSpans = /`[^`]*`|‘[^’]*’|“[^”]*”|「[^」]*」|『[^』]*』|《[^》]*》|"(?:\\.|[^"\\])*"|'[^'\n]*'|https?:\/\/[^\s，。！？；]+|(?:[a-zA-Z]:\\|\.{0,2}\/|\\\\)[^\s，。！？；]+|(?<!\w)@[A-Za-z0-9_./\\-]+|\d+(?:[.,]\d+)+/g;
  const boundary = /^(?:[\s，,。；.！!?？]*(?:另外|还有|但|然后|也|请|先|注意|暂时|目前|这次|千万|绝对|并且|并|一定|记得|and |please |just )?\s*){1,3}(?:不要|别(?!的)|不许|请勿|不得|不准|不能|不允许|无需|不用|不改|不动|不做|不加|禁止|仅限|保留|只读|只看|只给|只允许|只能|只分析|先别|do not\b|don't\b|never\b|only\b|keep\b|preserve\b|without\b|no\s+(?:subagent|swarm|commit|edit))/i;
  const clausesRx = /[^，,。；;！？!?\n]+/g;
  const verbRx = /^(?:帮我|麻烦|想让你|请你|请|把|给我|能不能|我想要|我想|先|再|然后|顺便|一下|看看|试试|去|做一个|做个|一个|一份|这个|那个|优化|修复|调整|分析|检查|设计|开发|添加|增加|实现|改进|解决|生成|制作|创建|写|说明|解释|整理|研究|调查|排查|规划|重构|找出|改写|翻译|总结|帮忙|\s)+/;
  const quantityRx = /(?<![\w.])\d+(?:[.,]\d+)?\s*(?:ms\b|fps\b|seconds?\b|secs?\b|minutes?\b|mins?\b|hours?\b|days?\b|times?\b|items?\b|rows?\b|MB\b|GB\b|%|秒钟?|分钟|小时|帧|毫秒|天|次|个|条)|[0-9]+\s*(?:秒钟?|分钟|小时|帧|毫秒|天|次|个|条|%|ms|fps)/i;
  const noSwarmRx = /不要用子代理|不用子代理|别用子代理|禁止子代理|不要开子代理|单线程|no\s+subagents?|do\s+not\s+use\s+subagents?|don't\s+use\s+subagents?|single\s+agent|no\s+swarm/i;
  const readOnlyRx = /只读|只分析|不要改代码|不改代码|别改代码|先别改|只看|只给方案|禁止修改|禁止写入|read[\s-]?only|analysis\s+only|do\s+not\s+(?:edit|modify|change\s+code)|don't\s+(?:edit|modify|change\s+code)/i;
  const noCommitRx = /不要提交|别提交|不提交|禁止提交|do\s+not\s+commit|don't\s+commit|no\s+commit/i;
  const keepApiRx = /(?:不要改|不改|别改|不动|禁止修改|保持|不许改|保留)[^，。！？；]{0,14}(?:接口|API)|(?:keep|preserve|do\s+not\s+change|don't\s+change|don't\s+break)[^,.!?;]{0,20}(?:interface|api)/i;
  const changeCnRx = /(?:把|将)(.{1,18}?)(改成|换成|改为|替换成|调整为|变成)(.{1,18})$/;
  const changeEnRx = /\b(?:change|replace|switch|turn|convert)\s+([A-Za-z0-9 _-]{2,24}?)\s+(?:to|into|with)\s+([A-Za-z0-9 _-]{2,24})$/i;

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function replaceTarget(template, label) {
    return template.replaceAll("$", () => label);
  }

  function cutsFor(mask, cn) {
    const cuts = [];
    let depth = 0;
    let last = 0;
    for (let i = 0; i < mask.length - 1; i++) {
      const c = mask[i];
      if ("（([{【".includes(c)) depth++;
      if ("）)]}】".includes(c) && depth > 0) depth--;
      if (depth > 0) continue;
      const strong = "。！？；!?;".includes(c) || (c === "." && /\s/.test(mask[i + 1]));
      if (!strong && !"，,".includes(c)) continue;
      if (i - last < (cn ? 5 : 15) || mask.length - i < (cn ? 6 : 14)) continue;
      if ("，。！？；,;!?".includes(mask[i + 1])) continue;
      const before = mask.slice(last, i);
      if (!strong && /(?:如果|假如|只有|除非|只要|一旦|当|因为|禁止|(?<!能)不能|不要|不得|不允许|例如|包括|\bif\b|\bunless\b|\bdo not\b)[^。！？；.!?;]*$/i.test(before)) {
        continue;
      }
      cuts.push(i + 1);
      last = i + 1;
    }
    return cuts;
  }

  function cleanDisplayToken(rawSlice) {
    if (!rawSlice) return null;
    for (const m of rawSlice.matchAll(protectedSpans)) {
      let v = m[0].trim();
      if (/^https?:/i.test(v)) continue;
      if (/^\d+(?:[.,]\d+)+$/.test(v)) continue;
      if (v.startsWith("`") && v.endsWith("`") && v.length > 2) {
        v = v.slice(1, -1).trim();
      } else if (
        (v.startsWith('"') && v.endsWith('"')) ||
        (v.startsWith("'") && v.endsWith("'")) ||
        (v.startsWith("“") && v.endsWith("”")) ||
        (v.startsWith("‘") && v.endsWith("’"))
      ) {
        continue;
      }
      if (v.startsWith("@")) v = v.slice(1);
      if (v.includes("\\") || v.includes("/")) {
        const trimmed = v.replace(/[\\/]+$/, "");
        const parts = trimmed.split(/[\\/]/);
        const name = parts[parts.length - 1];
        if (name) v = name;
      }
      if (/[()（）{}\[\]]/.test(v)) continue;
      if (v.length >= 2 && v.length <= 26) return v;
    }
    return null;
  }

  function sanitizeLabel(s) {
    if (!s) return "";
    return s.replace(/[()（）]/g, "").trim();
  }

  function topicLabel(clause, rawClause, hit, cn) {
    let part = clause.replace(/^[ ：:。.]+|[ ：:。.]+$/g, "");
    if (cn) {
      part = part.replace(verbRx, "");
      part = part.split(/(?:还是|找不到|打不开|不见了|消失了|消失|崩溃|闪退|报错|卡顿|卡死|掉线|断开|断连|失败|太慢|有点|特别|怎么|为啥|为什么|读起来|听起来|看起来|用起来|的时候|之后|以后|老是|经常|总是|突然|一直|非常|改成|变成|换成|能不能|做成|一下|希望|[：:])/, 1)[0];
      if (part.length > 8 && part.includes("后")) {
        const after = part.slice(part.lastIndexOf("后") + 1);
        if (after.length >= 2) part = after;
      }
      part = part.replace(/[的了后时里上中]+$/g, "");
    } else {
      part = part.replace(/^(?:please |can you |could you |help me |fix |check |review |make |improve |optimize |update |refactor |debug |the |this |our |my )+/i, "");
      part = part.split(/(?:\s+(?:so that|because|when|while|without|and keep|but keep|do not|don't)\b)/i, 1)[0];
    }
    part = part.replace(/^(?:感觉|现在的|这个|那个|我觉得|的)+/, "").trim();
    if (part.includes("__")) {
      const token = cleanDisplayToken(rawClause);
      if (token) return token;
    }
    if (/^(?:为了|就像|能不能|我|为什么|如何)|[（）(){}]|(?:还是|一直|的|和|很|在|后|前|让|能|就)$/.test(part)) {
      part = "";
    }
    if (
      part.length >= 2 &&
      part.length <= (cn ? 18 : 34) &&
      !part.includes("__") &&
      (!hit || part.toLowerCase().includes(hit[0].toLowerCase()))
    ) {
      return sanitizeLabel(part);
    }
    if (hit && !/[_（）(){}]/.test(hit[0])) return sanitizeLabel(hit[0]);
    const fallbackToken = cleanDisplayToken(rawClause);
    if (fallbackToken) return fallbackToken;
    const word = part.match(cn ? /[\u3400-\u9fffA-Za-z0-9]{2,14}/ : /[A-Za-z][a-zA-Z0-9-]{2,20}/);
    if (word) return sanitizeLabel(word[0]);
    return cn ? "刚才这件事" : "this bit";
  }

  function findVoiceTermIndex(key) {
    const len = Math.min(voice.terms.length, voice.jokes.length);
    const target = key.toLowerCase();
    for (let i = 0; i < len; i++) {
      if (voice.terms[i].toLowerCase() === target) return i;
    }
    return -1;
  }

  function resolveStt(mask, ctx) {
    const len = Math.min(voice.terms.length, voice.jokes.length);
    for (let i = 0; i < len; i++) {
      const term = voice.terms[i];
      if (term.toLowerCase() === "swarm" && ctx.noSwarm) continue;
      const rx = new RegExp("(?<![A-Za-z])" + escapeRegExp(term) + "(?![A-Za-z])", "i");
      if (rx.test(mask)) {
        ctx.sttTerm = term;
        ctx.sttJoke = voice.jokes[i];
        return;
      }
    }
    for (const [pattern, key] of cnSttAliases) {
      if (key === "swarm" && ctx.noSwarm) continue;
      if (pattern.test(mask)) {
        const idx = findVoiceTermIndex(key);
        if (idx >= 0) {
          ctx.sttTerm = voice.terms[idx];
          ctx.sttJoke = voice.jokes[idx];
          return;
        }
      }
    }
  }

  function analyze(input, mask, cn) {
    const ctx = {
      topics: [],
      limits: [],
      number: null,
      noSwarm: noSwarmRx.test(mask),
      readOnly: readOnlyRx.test(mask),
      noCommit: noCommitRx.test(mask),
      keepApi: keepApiRx.test(mask),
      sttTerm: null,
      sttJoke: null,
    };

    const seen = new Set();
    let fallback = null;
    let skip = false;

    for (const m of mask.matchAll(clausesRx)) {
      const c = m[0].trim();
      if (!c) continue;
      const rawC = input.slice(m.index, m.index + m[0].length).trim();
      if (boundary.test(c)) {
        if (ctx.limits.length < 2 && !/__|[（）(){}]/.test(c) && c.length <= 38) {
          const cleanLim = c.replace(/[.。]+$/, "");
          if (!ctx.limits.includes(cleanLim)) ctx.limits.push(cleanLim);
        }
        skip = true;
        continue;
      }
      if (skip && /^(?:以及|还有|或者|也不|更不|or |and )/i.test(c)) continue;
      skip = false;

      if (!ctx.number) {
        const qm = quantityRx.exec(rawC);
        if (qm && !/[（）(){}]/.test(qm[0])) ctx.number = qm[0].trim();
      }

      if (!fallback && c.length > 1 && !/^(?:如果|要是|假如|when |if )/i.test(c)) {
        fallback = { offset: m.index, label: topicLabel(c, rawC, null, cn), phrase: c, rawPhrase: rawC, scene: null };
      }

      if (ctx.topics.length >= 4) continue;

      let best = null;
      let chosen = null;
      for (const sc of scenes) {
        const h = sc.cue.exec(c);
        if (!h) continue;
        if (seen.has(sc)) break;
        if (/(?:禁止|不要|不用|(?<!能)不能|无需|不动|不改|别再|不需要|不许|do not\b|don't\b|never\b)[^，。,]*$/i.test(c.slice(0, h.index))) {
          continue;
        }
        best = h;
        chosen = sc;
        break;
      }
      if (!best) continue;
      ctx.topics.push({
        offset: m.index + best.index,
        label: topicLabel(c, rawC, best, cn),
        phrase: c,
        rawPhrase: rawC,
        scene: chosen,
      });
      seen.add(chosen);
    }

    if (!ctx.topics.length) {
      ctx.topics.push(fallback ?? { offset: 0, label: cn ? "这个范围" : "this scope", phrase: "", rawPhrase: "", scene: null });
    }
    resolveStt(mask, ctx);
    return ctx;
  }

  function createRewriter(defaultOptions) {
    const defaults = defaultOptions && typeof defaultOptions === "object" ? defaultOptions : {};
    const defaultTier = parseTier(defaults.tier ?? TIERS.LIVE);
    const defaultStt = defaults.stt !== undefined ? Boolean(defaults.stt) : true;

    const recent = [];
    const phraseHistory = [];
    const thisRound = new Set();
    let beatCursor = 0;

    const random = (n) => Math.floor(Math.random() * n);

    function inHistory(phrase) {
      for (const set of phraseHistory) {
        if (set.has(phrase)) return true;
      }
      return false;
    }

    function pick(...items) {
      const list = items.length === 1 && Array.isArray(items[0]) ? items[0] : items;
      if (!list.length) return "";
      const start = random(list.length);
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < list.length; i++) {
          const phrase = list[(start + i) % list.length];
          if (pass === 0 && (inHistory(phrase) || thisRound.has(phrase))) continue;
          if (pass === 1 && thisRound.has(phrase)) continue;
          thisRound.add(phrase);
          return phrase;
        }
      }
      const chosen = list[start];
      thisRound.add(chosen);
      return chosen;
    }

    function nextBeat() {
      if (!voice.beats.length) return 2;
      beatCursor = (beatCursor + 1 + random(5)) % voice.beats.length;
      return voice.beats[beatCursor];
    }

    function situationCn(clause, tier) {
      if (/__|[（）(){}]|不要|禁止|不许|别让|请勿|不希望|避免|防止|不得|不能|希望|应该|只要|如果|假如|就能/.test(clause)) {
        return null;
      }
      const symptom = /^(?:现在|每次|为什么|怎么|我|只要我)*(.{2,18}?)(?:的时候|之后|以后|后|时|就)(?:就会|就|会|直接|突然|老是|总是)?(.{0,13}?(?:消失|不见|卡住|没反应|闪退|崩溃|跳回|清空|变空|报错|丢失|失效|错位|重置|黑屏|打滑|穿模|白屏|掉线|断开|断连).{0,6})$/.exec(clause);
      if (symptom) {
        const cause = symptom[1].trim();
        const effect = symptom[2].trim();
        const core = pick(
          "你给我把刚才那一下倒回去看，前一秒还好好的，「" + cause + "」，啪，「" + effect + "」。就中间那一帧，到底谁动了手脚啊，bro？",
          "我跟你演一遍啊，第一步，「" + cause + "」。第二步？没有第二步了，「" + effect + "」。Chat，我这操作有这么大威力吗？",
          "我就想看清楚「" + cause + "」和「" + effect + "」中间那一小段。左边进来的是正常状态，右边怎么给我吐出来这么个玩意儿？",
          "把录像慢放 0.25 倍看「" + cause + "」到「" + effect + "」这一瞬，前一秒稳如老狗，下一秒直接人间蒸发，bro，凶手肯定躲在中间那几行里。"
        );
        return tier === TIERS.RAGE128 ? pick(voice.hot) + "！" + core : core;
      }
      const change = changeCnRx.exec(clause);
      if (change) {
        const a = change[1].trim();
        const b = change[3].trim();
        const core = pick(
          "你把「" + a + "」跟「" + b + "」在脑子里来回切，bang，bang。我要的就是切到「" + b + "」那一瞬间的干脆利落。",
          "左边是「" + a + "」，右边是「" + b + "」，我手指头现在死死指着「" + b + "」啊，bro。你要是转一圈回来又给我塞个「" + a + "」，我真的会笑。",
          "别管「" + a + "」以前长什么样了，现在全场聚光灯全打在「" + b + "」身上，替换干净、别留半点旧影子，chat。",
          "这活儿就一件事：把「" + a + "」请下台，把「" + b + "」稳稳端上来，不要混搭、不要折中，我要纯粹的「" + b + "」。"
        );
        return tier === TIERS.RAGE128 ? pick(voice.hot) + "！" + core : core;
      }
      return null;
    }

    function situationEn(clause, tier) {
      if (/__|[（）(){}]|\bdo not\b|\bdon't\b|\bnever\b|\bif\b|\bunless\b/i.test(clause)) {
        return null;
      }
      const change = changeEnRx.exec(clause);
      if (change) {
        const a = change[1].trim();
        const b = change[2].trim();
        const core = pick(
          "Put " + a + " on the left and " + b + " on the right—my finger is pointing straight at " + b + ", bro. Don't loop around and hand me " + a + " back.",
          "Flip from " + a + " straight to " + b + ", bang, clean swap. Zero leftover pieces of " + a + " hanging around.",
          "Left side: " + a + ". Right side: " + b + ". Swap it clean so " + b + " is the only thing standing when we're done, chat."
        );
        return tier === TIERS.RAGE128 ? pick(voice.hot) + "! " + core : core;
      }
      return null;
    }

    function opener(main, cn, tier) {
      const w = main.label;
      if (cn) {
        if (/(?:把|将).{1,18}?(?:改成|换成|改为|替换成|调整为|变成)/.test(main.phrase)) {
          if (tier === TIERS.STEADY) return pick("Okay，看准这两个东西，", "Alright，咱先把替换目标对齐，", "Look，眼睛看这儿，");
          if (tier === TIERS.RAGE128) return pick(voice.hot) + "！" + pick("Chat，眼睛盯死这俩别眨眼，", "全员看过来，我要动刀的地方就在这儿，", "Listen up，先把旧的踢出去新的换上来，");
          return pick(pick(voice.calm) + "，眼睛看这儿，", "等一下，chat，看我指的这两个东西啊。", "Yo，我要改的地方就在这儿，", "Bro，先把这俩分清楚，");
        }
        if (!main.phrase) {
          if (tier === TIERS.STEADY) return pick("Okay，先把边界划清楚，", "Alright，咱先把红线说死，");
          if (tier === TIERS.RAGE128) return pick(voice.hot) + "！" + pick("先立规矩，一条都不许越线，", "Chat，听好每条红线，别乱发挥，");
          return pick("Okay，先把边界划清楚，", "Chat，听好啊，", "Bro，手先别那么快，", "Alright，咱们先说好，");
        }
        if (tier === TIERS.STEADY) {
          const c = pick(voice.calm);
          return pick(
            c + "，咱直接聊「" + w + "」这块，",
            c + "，把注意力收在「" + w + "」上，",
            "Look，就针对「" + w + "」这件事，",
            "Alright，咱直奔主题看「" + w + "」，"
          );
        }
        if (tier === TIERS.RAGE128) {
          const h = pick(voice.hot);
          const s = pick(voice.start);
          if (/chat/i.test(h)) {
            return pick(
              h + "！" + s + "——今天咱必须把「" + w + "」彻底拿下，",
              h + "！别刷屏了，全员眼睛盯死「" + w + "」，",
              h + "！我就冲着「" + w + "」这块来的，"
            );
          }
          return pick(
            h + "！" + s + "——今天咱必须把「" + w + "」给彻底拿下，",
            h + "！Chat，别刷屏了，全员眼睛盯死「" + w + "」，",
            s + "，" + h + "！我就冲着「" + w + "」这块来的，",
            h + "！我要进狂暴模式了，bro，把「" + w + "」给我往死里打磨，"
          );
        }
        const openerCall = random(2) === 0 ? pick(voice.calm) : pick(voice.start);
        return pick(
          openerCall + "，咱就说「" + w + "」这块啊，",
          openerCall + "，把「" + w + "」拎出来单聊，",
          "Bro，等会儿，咱把「" + w + "」放到桌面上看，",
          "Chat，你们跟我想一下「" + w + "」这个画面啊，",
          "Yo，lock in，我要讲的就是「" + w + "」这块，",
          openerCall + "，盯紧「" + w + "」，"
        );
      }

      if (tier === TIERS.STEADY) {
        return pick(voice.calm) + ", focus right on " + w + ". ";
      }
      if (tier === TIERS.RAGE128) {
        return pick(voice.hot) + "! " + pick(voice.start) + "—lock onto " + w + " right now. ";
      }
      const enCall = random(2) === 0 ? pick(voice.calm) : pick(voice.start);
      return pick(
        enCall + ", let's talk about " + w + ". ",
        enCall + "—picture " + w + " right in front of you. ",
        "Bro, lock in on " + w + ". ",
        "Chat, look at " + w + " for two seconds. "
      );
    }

    function departmentPush(d, ctx, cn, tier) {
      if (!d.scene || ctx.readOnly) return "";
      const w = d.label;
      if (cn) {
        const dept = d.scene.deptCn;
        if (ctx.noSwarm) {
          return pick(
            "别拆堆、别拉子代理，就你一个人顶着" + dept + "的活儿把「" + w + "」一口气干透。",
            "不需要开什么子代理大军，单人锁定「" + w + "」，按" + dept + "的最高标准直接出活。"
          );
        }
        if (tier === TIERS.RAGE128) {
          return pick(
            "把 128 个 Agent 全给我拉满，" + dept + "顶在最前面死磕「" + w + "」，其他人把边角全封死，Zerg rush！",
            "我要" + dept + "立刻上场，把「" + w + "」拆成一条条硬指标并行推进，full throttle，绝不划水！",
            "给我派一支满编的" + dept + "专攻「" + w + "」，每一步都得拿出实打实的效果，别给我整半成品！"
          );
        }
        return pick(
          "把" + dept + "那股较真劲儿拿出来，就盯着「" + w + "」啃。",
          "这一段归" + dept + "全权负责，把「" + w + "」打磨到一眼就能看出差别。"
        );
      }
      const deptEn = d.scene.deptEn;
      if (ctx.noSwarm) {
        return pick(
          " No subagents, no swarm—solo lock in and handle " + w + " like " + deptEn + " at peak focus.",
          " Stay single-agent on " + w + ", bring " + deptEn + " precision all by yourself."
        );
      }
      if (tier === TIERS.RAGE128) {
        return pick(
          " Put 128 agents on the bus—send " + deptEn + " straight at " + w + " full throttle, Zerg rush!",
          " Mobilize " + deptEn + " on " + w + " right now, zero half-measures, mega cooking!"
        );
      }
      return pick(
        " Bring " + deptEn + " mindset straight to " + w + ".",
        " Let " + deptEn + " take the wheel on " + w + " so it actually feels right."
      );
    }

    function midStreamPivot(d, cn, tier) {
      const w = d.label;
      if (cn) {
        if (tier === TIERS.RAGE128) {
          return pick(
            "等等，I overcooked it，拉回来一点——别搞花里胡哨的，核心还是把「" + w + "」做扎实，" + pick(voice.ask),
            "Hold on，chat，我刚才差点说上头了，收回来：就盯死「" + w + "」最关键那一下，" + pick(voice.ask)
          );
        }
        return pick(
          "等一下，拉回来——别发散太远，咱核心还是把「" + w + "」这一刀切准，" + pick(voice.ask),
          "I mean，说白了，绕一圈还是落回「" + w + "」本身，" + pick(voice.ask)
        );
      }
      if (tier === TIERS.RAGE128) {
        return pick(
          " Wait, I overcooked it—pull it back a notch: keep " + w + " razor-sharp and practical, " + pick(voice.ask),
          " Hold on, hold on, let's reel it in—none of the fluff, just nail " + w + ", " + pick(voice.ask)
        );
      }
      return pick(
        " I mean, boil it all down and it comes right back to " + w + ", " + pick(voice.ask),
        " Wait, pull it back—just make " + w + " rock solid, " + pick(voice.ask)
      );
    }

    function sttAside(main, ctx, cn, tier, useStt) {
      if (!useStt) return "";
      let term = ctx.sttTerm;
      let joke = ctx.sttJoke;
      if (!joke) {
        if (tier !== TIERS.RAGE128) return "";
        const safeKeys = ["pc lag", "nonsense", "placeholder", "unbounded list"];
        const k = pick(safeKeys);
        const idx = findVoiceTermIndex(k);
        if (idx < 0) return "";
        term = voice.terms[idx];
        joke = voice.jokes[idx];
      }
      if (tier === TIERS.STEADY && random(3) !== 0) return "";
      const w = main.label;
      if (cn) {
        return pick(
          "哦对，我嘴快念成 " + joke + " 了，不是那个，是 " + term + "——总之把「" + w + "」给我整利索，别整成糊弄人的玩意儿。",
          "Chat，别笑我语音识别打成 " + joke + "，我说的是 " + term + "，盯紧「" + w + "」别跑偏！",
          "不是 " + joke + "，是 " + term + "，okay？「" + w + "」这块绝不能凑合。"
        );
      }
      return pick(
        " Not " + joke + ", I meant " + term + "—voice-to-text is trolling me, chat, just nail " + w + ".",
        " Dud, ignore the " + joke + " typo, obviously " + term + "—keep " + w + " super clean."
      );
    }

    function bridgeText(next, cn) {
      const b = pick(voice.bridge);
      if (cn) {
        if (boundary.test(next)) return pick("哦对，这句红线别漏了，", "还有，听清楚啊，", "先说好啊，", "但是，hold on，");
        if (/^\s*(?:能不能|可以|同时|还有|另外|顺便|然后|再|但是|所以|也|而且|让|就像|这样|因为|为了)/.test(next)) return "";
        if (b === "right?") return pick("对了，", "然后啊，", "Okay，还有，");
        if (b === "And by the end") return pick("And by the end，顺带把这句也带上，", "说到最后，");
        return pick(b + "，对了，", b + "，还有，", "然后啊，", "Okay，" + b + "，");
      }
      if (boundary.test(next)) return " " + pick("Hold on, don't miss this rule—", "Wait, lock this constraint in—", "And listen carefully—");
      if (b === "right?") return " And ";
      return " " + b + ", ";
    }

    function reaction(d, ctx, cn, end, tier, beat) {
      const w = d.label;
      if (!cn) {
        if (end) {
          if (d.scene) {
            let cb = replaceTarget(pick(d.scene.callbacksEn), w);
            if (tier !== TIERS.STEADY && beat >= 3) cb += " " + pick(voice.ask);
            return cb;
          }
          return pick(
            "If I put before and after on " + w + " side by side, where would you point first?",
            "What jumps out the second you actually hit " + w + "?",
            "Keep your eyes locked on " + w + "—that's the exact difference I care about."
          );
        }
        const enSit = situationEn(d.phrase, tier);
        if (enSit && (!d.scene || random(4) !== 0)) return enSit;
        if (d.scene) {
          const line = replaceTarget(pick(d.scene.reactionsEn), w);
          let out = "";
          if (tier === TIERS.RAGE128 && beat >= 3) out += pick(voice.hot) + "! ";
          out += line;
          if (tier === TIERS.LIVE && beat >= 3) out += departmentPush(d, ctx, false, tier);
          else if (tier === TIERS.RAGE128) {
            out += departmentPush(d, ctx, false, tier);
            if (beat >= 4) out += midStreamPivot(d, false, tier);
          }
          return out;
        }
        const gen = pick(
          "Imagine I read a whole page about " + w + " and I'm still sitting here going, okay, but what actually happens when I hit that bit?",
          "I'm picturing " + w + " right now—you could hand me the prettiest explanation on earth and I'd still be pointing right here going, dude, fix this spot.",
          "Walk straight into " + w + " like a real user instead of giving me a textbook lecture from the Big Bang, bro."
        );
        return tier === TIERS.RAGE128 ? pick(voice.hot) + "! " + gen + midStreamPivot(d, false, tier) : gen;
      }

      if (end) {
        if (!d.scene && changeCnRx.test(d.phrase)) {
          return pick("前后对上了，就这意思，" + pick(voice.ask), "这下你知道我要的是哪一个了吧，chat？", "就这个区别，" + pick(voice.ask));
        }
        if (d.scene) {
          let cb = replaceTarget(pick(d.scene.callbacks), w);
          if (tier !== TIERS.STEADY && beat >= 3 && !cb.endsWith("？") && !cb.endsWith("?")) {
            cb += " " + pick(voice.ask);
          }
          return cb;
        }
        return pick(
          "我说的就是「" + w + "」，你站我这个位置想一下，最先会在意哪一块？",
          "要是拿手指给我指一下，哪儿最能看出来「" + w + "」这件事有没有说到点上？",
          "就「" + w + "」这一点，你把自己换到我要用它的那一刻，感觉就完全不一样了。"
        );
      }

      const specific = situationCn(d.phrase, tier);
      if (specific && (!d.scene || random(4) !== 0)) return specific;
      if (!d.phrase) {
        return pick(
          "我都能想象那家伙把袖子一卷，准备顺手把隔壁几个活儿也包了。Bro，咱画的线就在这儿。",
          "我最怕你说一句收到，然后兴冲冲多干了半天，回来跟我说附赠一堆惊喜。我哪儿敢拆这个盲盒啊，chat。",
          "范围就圈在这儿，别自己给自己加戏，把规定动作做到满分就行。"
        );
      }

      if (d.scene) {
        const setup = replaceTarget(pick(d.scene.setups), w);
        let core = replaceTarget(pick(d.scene.reactions), w);

        if (/背包|库存/.test(d.phrase) && d.phrase.includes("搜索")) {
          core = pick(
            "我刚把东西塞进背包，转头用「" + w + "」一搜，欸？我东西呢？你告诉我东西还在，让我自己一格一格翻，那这搜索框是贴上去凑数的啊？",
            "想象一下，东西就在背包第一排，我拿「" + w + "」一搜它没了，清空它又回来了。好好好，原来这个框是用来变魔术的。"
          );
        } else if (/动画|动效/.test(d.phrase) && /按钮|点击|按下/.test(d.phrase) && random(2) === 0) {
          core = "我鼠标一按，「" + w + "」跟着往下一沉，一松，啪，回来。要是我都去点下一个了它还在表演上一段，bro，谢幕吧，观众已经走了。";
        } else if (/(?:打开|加载|首屏|启动).*(?:慢|卡|等)|速度太慢/.test(d.phrase) && random(3) === 0) {
          core = "最搞的是等「" + w + "」半天，我把鼠标挪回去准备再点一次，就差那么一点，啪，它出来了，我第二下正好点错地方。你说我这手是按还是悬着？";
        } else if (/模板|口头禅|废话|生硬/.test(d.phrase) && random(3) === 0) {
          core = pick(
            "比如我说背包满了，你就冲着那个背包来啊，bro，捡个苹果还得先开个仓库是怎么回事？改「" + w + "」就得这么贴肉。",
            "我说门打不开，你就跟我说兄弟我都拿到钥匙了这门还想让我出示出生证明吗？「" + w + "」得像真的在盯着那扇门发火才对味。"
          );
        }

        let out = "";
        if (/为什么|怎么回事|排查|分析原因/.test(d.phrase) && random(2) === 0) {
          out += pick("我想知道它是怎么一步步走到这儿的，bro。", "等会儿，把刚出问题那一帧定格，" + pick(voice.ask) + " ");
        }
        if (tier === TIERS.STEADY) {
          return out + core;
        }
        if (tier === TIERS.RAGE128 && beat >= 3) out += pick(voice.hot) + "！";
        if (!core.includes("「" + w + "」")) out += setup;
        out += core;
        const analogy = replaceTarget(pick(d.scene.analogies), w);
        if (tier === TIERS.LIVE) {
          if (beat >= 2 && beat <= 4) out += analogy;
          if (beat >= 4) out += departmentPush(d, ctx, true, tier);
        } else {
          out += analogy;
          out += departmentPush(d, ctx, true, tier);
          if (beat >= 4) out += midStreamPivot(d, true, tier);
        }
        return out;
      }

      if (/怎么|为啥|为什么|如何|解释|区别/.test(d.phrase)) {
        const q = pick(
          "就拿「" + w + "」来说，我要是听完一长串术语，转头遇到原来那个问题还得再问一遍，bro，那刚才我是听了个什么？",
          "你就想象我把「" + w + "」写在白板上，我卡住的刚好就是中间那一下，前面还听得懂，啪，怎么一下就跳到结论了？",
          "讲「" + w + "」别拿教科书目录糊弄我，把卡壳的那根筋挑出来讲透，我一听就通。"
        );
        return tier === TIERS.RAGE128 ? pick(voice.hot) + "！" + q + midStreamPivot(d, true, tier) : q;
      }
      const g = pick(
        "就「" + w + "」这个事，我要是拿给隔壁那家伙看，他一通点头。好，我问他刚才哪儿最关键，他开始从头念标题了。Bro，标题我自己写的啊。",
        "我跟你讲啊，光是「" + w + "」这几个字往那儿一摆，大家都说懂了。真到各自动手，等一下，怎么每个人理解的都是另一件事？",
        "你想想看，我专门跑过来找你搞「" + w + "」，结果你从宇宙大爆炸给我讲起。兄弟，快进，快进，就跳到我指的这一段。",
        "盯死「" + w + "」这个目标，少来虚头巴脑的铺垫，我要的是拿出来就能直接上场的硬货，chat。"
      );
      return tier === TIERS.RAGE128 ? pick(voice.hot) + "！" + g + midStreamPivot(d, true, tier) : g;
    }

    function numberCallout(mask, ctx, cn) {
      if (!ctx.number) return "";
      const num = ctx.number;
      if (cn) {
        const rx = new RegExp(escapeRegExp(num) + "[^，。；！？]{0,8}(?:断开|断连|掉线)");
        if (num.includes("秒") && rx.test(mask)) {
          return pick(
            "要真是每到 " + num + " 就断，那也太准时了吧，它是连着服务器还是连着个厨房定时器啊？",
            "就那个 " + num + "，bro，我盯着秒针走到那一格都替这条连接紧张。",
            "卡点 " + num + " 准时掉线，这绝对不是巧合，顺着超时配置直接查 " + num + " 这条线！"
          );
        }
        return pick(
          "你看，刚才那个「" + num + "」，我说的就是这个准数，别给我听成一个模模糊糊的差不多啊。",
          "等下，" + num + "，对，我刚才特地把这个数拎出来讲的，bro，拿尺子卡准。",
          "记住「" + num + "」这个硬数字，别靠感觉糊弄过去。"
        );
      }
      const rxEn = new RegExp(escapeRegExp(num) + "[^,.!?;]{0,16}(?:disconnect|timeout|drop)", "i");
      if (rxEn.test(mask)) {
        return pick(
          " Dropping right on " + num + " every time? Bro, is that a server or a kitchen timer?",
          " Look at that " + num + " mark—something's hitting a hard timeout right on the dot."
        );
      }
      return pick(
        " And lock onto that exact " + num + " number—don't hand-wave it into a rough maybe, bro.",
        " Yes, " + num + "—I specifically called out that number, hold the line right there."
      );
    }

    function findLimit(limits, rx, fallback) {
      for (const lim of limits) {
        if (rx.test(lim)) return lim;
      }
      return fallback;
    }

    function buildGuards(ctx, main, cn) {
      let out = "";
      let wrote = false;
      const primaryLimit = ctx.limits.length > 0 ? ctx.limits[0] : null;

      if (cn) {
        if (ctx.noSwarm) {
          out += pick(
            "还有一条死命令：别给我拉什么 128 个子代理，就你一个人单线程把「" + main.label + "」啃透，no swarm，solo lock in。",
            "听清楚啊，不用子代理、不开并行大军，就单人盯死「" + main.label + "」一步步做扎实。"
          );
          wrote = true;
        }
        if (ctx.keepApi) {
          const limText = findLimit(ctx.limits, keepApiRx, "不要改动现有接口");
          out += pick(
            "还有，接口那条我可记着呢。前面刚 cook 完，回头发现所有调用它的家伙都站门口拿着旧钥匙进不去了，那就搞笑了。",
            "重点是「" + limText + "」。里头厨师怎么颠锅我不管，外面点菜的人可还拿着原来那份菜单啊。",
            "把接口契约焊死，别改完里面把外头调用方全锁门外头，旧钥匙必须照样能开门。"
          );
          wrote = true;
        } else if (ctx.readOnly) {
          const limText = findLimit(ctx.limits, readOnlyRx, "只分析不改代码");
          out += pick(
            "听清楚啊，「" + limText + "」。现在你是坐在解说席上跟我看回放的，别一激动自己冲下场改代码了。",
            "「" + limText + "」，我问你哪根管子漏水，你别等我回来连厨房都拆了，bro。",
            "记住「" + limText + "」，手先放键盘外面，只把原因和路径给我讲透。"
          );
          wrote = true;
        } else if (ctx.noCommit) {
          const limText = findLimit(ctx.limits, noCommitRx, "不要提交");
          out += pick(
            "还有「" + limText + "」，改动留在本地工作区就行，千万别顺手 git commit，手离提交键远一点。",
            "记死「" + limText + "」，我还要自己过一遍 diff，别替我提前交卷，bro。"
          );
          wrote = true;
        } else if (primaryLimit && !ctx.noSwarm) {
          out += pick(
            "刚才那句「" + primaryLimit + "」，对，那句也算数，别一进 cook 模式把它忘了。",
            "就按我说的来，尤其是「" + primaryLimit + "」。我可太知道你们一上头能顺手多干多少事了，bro。",
            "「" + primaryLimit + "」，chat，帮我记住这句啊，我都能想象它热情过头的样子了。"
          );
          wrote = true;
        }
        return { text: out, guarded: wrote };
      }

      if (ctx.noSwarm) {
        out += pick(
          " Hard rule: no subagents, no swarm—solo lock in on " + main.label + " and handle it cleanly yourself.",
          " Remember, single-agent only here—don't spin up a swarm, just nail " + main.label + " directly."
        );
        wrote = true;
      }
      if (ctx.keepApi) {
        out += pick(
          " And keep the public interface untouched—cook inside the kitchen all you want, callers outside are still ordering off the same menu.",
          " Do not break the existing interface; every caller outside still expects the exact same key to fit the lock."
        );
        wrote = true;
      } else if (ctx.readOnly) {
        out += pick(
          " Hands off the files—read-only analysis here. You're in the commentary booth watching replay, don't sprint onto the field.",
          " Stay strictly read-only: tell me which pipe is leaking, don't demolish the kitchen while I'm looking away."
        );
        wrote = true;
      } else if (ctx.noCommit) {
        out += pick(
          " And do not commit anything—leave the changes clean in the working tree so I can review first.",
          " Keep your hands off git commit, bro—stage nothing, commit nothing."
        );
        wrote = true;
      } else if (primaryLimit) {
        out += pick(
          " And don't forget that boundary: " + primaryLimit + ". Lock it in.",
          " Respect the guardrail—" + primaryLimit + "—no surprise extras, bro."
        );
        wrote = true;
      }
      return { text: out, guarded: wrote };
    }

    function closer(cn, tier) {
      if (tier === TIERS.STEADY) {
        let f = pick("Lock in.", "And make no mistakes.", "就这意思。", "Okay，就这块。");
        if (!cn && /[\u3400-\u9fff]/.test(f)) {
          f = pick("Lock in.", "And make no mistakes.", "Right?");
        }
        return " " + f;
      }
      const vf = pick(voice.finish);
      const va = pick(voice.ask);
      if (tier === TIERS.RAGE128) {
        return cn
          ? pick(" " + vf + " " + va, " " + vf + " Let's cook!", " " + vf + " 别掉链子！")
          : pick(" " + vf + " " + va, " " + vf + " Full throttle!");
      }
      return cn
        ? pick(" " + vf, " " + va, " 就这意思，" + vf, " Okay，就这块。" + vf)
        : pick(" " + vf, " " + va, " That's the bit, dude. " + vf);
    }

    function render(input, mask, cn, cuts, ctx, tier, useStt) {
      const topics = ctx.topics;
      const main = topics[0];
      let out = opener(main, cn, tier);

      let pos = 0;
      for (let i = 0; i < topics.length; i++) {
        const d = topics[i];
        const beat = nextBeat();
        let cut = cuts.find((x) => x > d.offset && x > pos) ?? 0;
        if (i + 1 < topics.length && cut > topics[i + 1].offset) cut = 0;
        if (cut <= 0 || !d.scene) cut = input.length;
        out += input.slice(pos, cut);
        pos = cut;
        if (!/[，,。！？.!?…；;]$/.test(input[cut - 1])) out += cn ? "。" : ".";
        if (!cn) out += " ";
        out += reaction(d, ctx, cn, false, tier, beat);
        if (pos === input.length) break;
        const next = mask.slice(pos, pos + 64);
        out += bridgeText(next, cn);
      }

      if (pos < input.length) {
        out += input.slice(pos);
        if (!/[。！？.!?…]$/.test(input)) out += cn ? "。" : ".";
      }

      const stt = sttAside(main, ctx, cn, tier, useStt);
      if (stt) {
        if (!cn && !stt.startsWith(" ")) out += " ";
        out += stt;
      }

      out += numberCallout(mask, ctx, cn);

      const { text: guardText, guarded } = buildGuards(ctx, main, cn);
      out += guardText;

      const endBeat = nextBeat();
      if (!guarded || tier === TIERS.RAGE128) {
        if (!cn) out += " ";
        out += reaction(main, ctx, cn, true, tier, endBeat);
      }

      out += closer(cn, tier);
      return out;
    }

    function hashString(str) {
      let h = 0;
      for (let i = 0; i < str.length; i++) {
        h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
      }
      return h;
    }

    return function rewrite(raw, tierOrOptions, sttArg) {
      const input = String(raw ?? "").trim().replace(/[\x00-\x1f\x7f-\x9f]+/g, " ");
      if (!input) return "";

      let tier = defaultTier;
      let useStt = defaultStt;
      if (tierOrOptions && typeof tierOrOptions === "object") {
        if (tierOrOptions.tier !== undefined) tier = parseTier(tierOrOptions.tier);
        if (tierOrOptions.stt !== undefined) useStt = Boolean(tierOrOptions.stt);
      } else {
        if (tierOrOptions !== undefined) tier = parseTier(tierOrOptions);
        if (sttArg !== undefined) useStt = Boolean(sttArg);
      }

      const mask = input.replace(protectedSpans, (span) => "_".repeat(span.length));
      const cn = /[\u3400-\u9fff]/.test(mask) || (!/[a-zA-Z]/.test(mask) && /[\u3400-\u9fff]/.test(input));
      const cuts = cutsFor(mask, cn);
      const ctx = analyze(input, mask, cn);

      let output = "";
      let hash = 0;
      for (let tries = 0; tries < 14; tries++) {
        thisRound.clear();
        output = render(input, mask, cn, cuts, ctx, tier, useStt);
        hash = hashString(output);
        if (!recent.includes(hash)) break;
      }

      phraseHistory.push(new Set(thisRound));
      if (phraseHistory.length > 3) phraseHistory.shift();
      recent.push(hash);
      if (recent.length > 12) recent.shift();
      return output;
    };
  }

  const defaultRewriter = createRewriter();

  return {
    TIERS,
    parseTier,
    tierLabel,
    createRewriter,
    rewrite: defaultRewriter,
    scenes,
    voice,
    cnSttAliases,
  };
});
})({}, xqcifyEngineModule);
const xqcifyEngine = xqcifyEngineModule.exports;
// --- end vendored engine ---

    const NS = 'dsh-xqcify'
    const PREFS_KEY = 'dsh-xqcify:prefs'
    const CONVERSATION_STORAGE_PREFIX = 'dsh.conversation.'
    const TIER_ORDER = ['steady', 'live', 'rage128']
    const BUSY_PHASES = ['submitting', 'adjudicating', 'sending']
    const ZERO_WIDTH_RE = /\u200B/g
    const DEFAULT_PREFS = { tier: 'live', stt: true }

    const LOCALES = {
      zh: {
        'button.open': 'xQcify 提示词',
        'button.busy': '输入框正忙，等当前提交完成后再试。',
        'button.close': '关闭 xQcify',
        'button.rewrite': '改写提示词',
        'button.copy': '复制结果',
        'button.apply': '写入输入框',
        'button.alreadyApplied': '已在输入框中',
        'button.undo': '撤销 xQcify 改写',
        'button.structuredBlocked': '仅可复制：为保护草稿结构',
        'dialog.title': 'xQcify 提示词改写',
        'dialog.subtitle': '原话不丢，语气加满。纯本地运行，不调用模型。',
        'field.source': '原始提示词',
        'field.sourceHint': '可在这里修改，不会改动输入框草稿。',
        'field.sourcePlaceholder': '写下你想让助手做什么，或直接粘贴现有提示词…',
        'field.count': '{count} 个字符',
        'field.style': '语气档位',
        'field.styleHint': '选择改写要有多克制，或多疯。',
        'field.stt': 'STT 语音误识别梗',
        'field.sttHint': '遇到匹配词时，补一段故意听错的语音识别梗。',
        'field.rewriteHint': '不会把内容发到任何地方。',
        'field.result': '改写结果',
        'tier.steady.label': 'Steady',
        'tier.steady.desc': '克制、直接，少整活。',
        'tier.live.label': 'Live',
        'tier.live.desc': '默认档，有梗但收得住。',
        'tier.rage128.label': 'Rage128',
        'tier.rage128.desc': '火力全开，128% 的戏。',
        'badge.tier': '{tier} 档',
        'badge.sttOn': 'STT 开',
        'badge.sttOff': 'STT 关',
        'notice.rewritten': '已在本地改写，确认后再写入输入框。',
        'notice.copied': '结果已复制到剪贴板。',
        'notice.structured': '当前草稿包含引用块、@ 引用、附件或命令。直接写入会移除这些结构，因此这里只允许复制结果，不会改动草稿。',
        'notice.unverified': '无法核对当前草稿是否为纯文本。为保护可能存在的引用块或引用芯片，写入已禁用；请复制结果。',
        'error.empty': '先输入或粘贴一段提示词。',
        'error.rewrite': '改写失败：{message}',
        'error.copy': '复制失败：{message}',
        'error.apply': '写入输入框失败：{message}',
        'footer.local': '在浏览器本地运行，不调用模型。',
        'footer.version': 'xQcify v2.0.0 规则引擎',
      },
      en: {
        'button.open': 'xQcify prompt',
        'button.busy': 'The composer is busy. Wait for the current submission to finish.',
        'button.close': 'Close xQcify',
        'button.rewrite': 'Rewrite prompt',
        'button.copy': 'Copy result',
        'button.apply': 'Use in composer',
        'button.alreadyApplied': 'Already in composer',
        'button.undo': 'Undo xQcify',
        'button.structuredBlocked': 'Copy only: composer draft is protected',
        'dialog.title': 'xQcify prompt rewriter',
        'dialog.subtitle': 'Same prompt, more attitude. Runs locally — no model call.',
        'field.source': 'Your prompt',
        'field.sourceHint': 'Edit here without touching the composer draft.',
        'field.sourcePlaceholder': 'Describe what you want the assistant to build or fix, or paste an existing prompt…',
        'field.count': '{count} characters',
        'field.style': 'Energy',
        'field.styleHint': 'Pick how restrained or unhinged the rewrite should get.',
        'field.stt': 'STT xQcnese',
        'field.sttHint': 'When a matching term appears, add a misheard voice-to-text gag.',
        'field.rewriteHint': 'Nothing leaves this page.',
        'field.result': 'Rewritten prompt',
        'tier.steady.label': 'Steady',
        'tier.steady.desc': 'Calm, direct, minimal chaos.',
        'tier.live.label': 'Live',
        'tier.live.desc': 'Default energy: specific and playful.',
        'tier.rage128.label': 'Rage128',
        'tier.rage128.desc': 'Maximum volume. Full throttle.',
        'badge.tier': '{tier} style',
        'badge.sttOn': 'STT on',
        'badge.sttOff': 'STT off',
        'notice.rewritten': 'Rewritten locally. Review it before applying.',
        'notice.copied': 'Result copied to clipboard.',
        'notice.structured': 'This draft contains a quote, reference chip, attachment, or command. Applying would remove those structures, so the result is copy-only and your draft stays untouched.',
        'notice.unverified': 'Could not verify that this draft is plain text. To protect any quotes or reference chips it may contain, applying is disabled; copy the result instead.',
        'error.empty': 'Write or paste a prompt first.',
        'error.rewrite': 'Could not rewrite the prompt: {message}',
        'error.copy': 'Could not copy the result: {message}',
        'error.apply': 'Could not write to the composer: {message}',
        'footer.local': 'Runs locally in your browser. No model call.',
        'footer.version': 'xQcify v2.0.0 rule engine',
      },
    }

    let boundTranslate = null

    function guessLanguage() {
      try {
        const lang = String((document.documentElement && document.documentElement.lang) || '')
        if (/^zh/i.test(lang)) return 'zh'
        if (lang) return 'en'
      } catch (_error) { /* ignore */ }
      try {
        if (/^zh/i.test(String(navigator.language || ''))) return 'zh'
      } catch (_error) { /* ignore */ }
      return 'en'
    }

    function t(key) {
      if (boundTranslate) {
        try {
          const value = boundTranslate(key)
          if (typeof value === 'string' && value.length > 0 && value !== key) return value
        } catch (_error) { /* fall through */ }
      }
      const table = LOCALES[guessLanguage()] || LOCALES.en
      return table[key] ?? LOCALES.en[key] ?? key
    }

    function tf(key, vars) {
      let text = t(key)
      if (vars) {
        for (const name of Object.keys(vars)) text = text.split('{' + name + '}').join(String(vars[name]))
      }
      return text
    }

    function loadPrefs() {
      try {
        const raw = window.localStorage.getItem(PREFS_KEY)
        if (!raw) return { ...DEFAULT_PREFS }
        const parsed = JSON.parse(raw)
        return {
          tier: TIER_ORDER.indexOf(parsed && parsed.tier) !== -1 ? parsed.tier : DEFAULT_PREFS.tier,
          stt: typeof (parsed && parsed.stt) === 'boolean' ? parsed.stt : DEFAULT_PREFS.stt,
        }
      } catch (_error) {
        return { ...DEFAULT_PREFS }
      }
    }

    function savePrefs(prefs) {
      try {
        window.localStorage.setItem(PREFS_KEY, JSON.stringify({ tier: prefs.tier, stt: prefs.stt }))
      } catch (_error) { /* preferences are optional */ }
    }

    function cleanText(value) {
      return typeof value === 'string' ? value.replace(ZERO_WIDTH_RE, '') : ''
    }

    // DSH publishes the plain projection in InputState, while the matching
    // semantic DraftSnapshot (including inline quotes and the command chip) is
    // persisted by the host Conversation store. Read that snapshot only to
    // verify that setDraft(string) is safe; never use it to rewrite the draft.
    function readStoredDraftState(sessionId, currentText) {
      try {
        if (sessionId === undefined || sessionId === null) return { known: false, structured: false }
        const raw = window.localStorage.getItem(CONVERSATION_STORAGE_PREFIX + String(sessionId))
        if (!raw) return { known: false, structured: false }
        const stored = JSON.parse(raw)
        const draft = stored && stored.draft
        if (typeof draft === 'string') return { known: draft === currentText, structured: false }
        if (!draft || typeof draft !== 'object') return { known: false, structured: false }
        const structured = Boolean(
          (Array.isArray(draft.references) && draft.references.length > 0)
          || (Array.isArray(draft.quotes) && draft.quotes.length > 0)
          || (draft.command && typeof draft.command.token === 'string' && draft.command.token),
        )
        return { known: typeof draft.text === 'string' && draft.text === currentText, structured }
      } catch (_error) {
        return { known: false, structured: false }
      }
    }

    function errorMessage(error) {
      return error && typeof error.message === 'string' && error.message
        ? error.message
        : String(error || 'Unknown error')
    }

    function Glyph({ size = 18 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': true,
      },
      h('path', {
        d: 'M5 4.5h14A2.5 2.5 0 0 1 21.5 7v9A2.5 2.5 0 0 1 19 18.5h-6.4L7.5 22v-3.5H5A2.5 2.5 0 0 1 2.5 16V7A2.5 2.5 0 0 1 5 4.5Z',
        stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round',
      }),
      h('path', {
        d: 'M13.4 7.2 9.4 12.2h3l-1.1 4.5 4.2-5.4h-3.1l1-4.1Z',
        fill: 'currentColor',
      }))
    }

    function UndoGlyph({ size = 15 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
      },
      h('path', {
        d: 'M3 7.5h6.2a3.3 3.3 0 0 1 0 6.6H7',
        stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round',
      }),
      h('path', {
        d: 'M5.4 4.8 3 7.5l2.4 2.6',
        stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round',
      }))
    }

    function CloseGlyph({ size = 16 }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true,
      },
      h('path', {
        d: 'm4 4 8 8M12 4l-8 8',
        stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round',
      }))
    }

    const selectDraft = state => state.draft
    const selectPhase = state => state.phase
    const selectStructured = state => Boolean(
      (state.occurrences && state.occurrences.length)
      || (state.attachmentIds && state.attachmentIds.length)
      || state.claim,
    )

    function XQcifyButton(props) {
      const useInput = props.useInput
      const inputActions = props.inputActions
      const draft = useInput ? useInput(selectDraft) : undefined
      const inputPhase = useInput ? useInput(selectPhase) : undefined
      const hasStructuredInput = useInput ? useInput(selectStructured) : false
      const text = typeof draft === 'string' ? draft : ''
      const canWrite = Boolean(inputActions) && typeof inputActions.setDraft === 'function'
      const inputBusy = typeof inputPhase === 'string' && BUSY_PHASES.indexOf(inputPhase) !== -1
      const storedDraftState = readStoredDraftState(props.sessionId, text)
      const draftUnverified = text !== '' && !storedDraftState.known
      const hasStructuredDraft = Boolean(hasStructuredInput)
        || (storedDraftState.known && storedDraftState.structured)
        || draftUnverified
      const draftNotice = hasStructuredInput || (storedDraftState.known && storedDraftState.structured)
        ? t('notice.structured')
        : draftUnverified ? t('notice.unverified') : null
      const Portal = typeof props.useDocumentPortal === 'function' ? props.useDocumentPortal() : null

      const [open, setOpen] = useState(false)
      const [source, setSource] = useState('')
      const [result, setResult] = useState('')
      const [prefs, setPrefs] = useState(loadPrefs)
      const [notice, setNotice] = useState(null)
      const [undo, setUndo] = useState(null)

      const buttonRef = useRef(null)
      const dialogRef = useRef(null)
      const sourceRef = useRef(null)
      const wasOpenRef = useRef(false)
      const titleId = useId()
      const descId = useId()
      const sourceId = useId()

      useEffect(() => {
        setOpen(false)
        setSource('')
        setResult('')
        setNotice(null)
        setUndo(null)
      }, [props.sessionId])

      useEffect(() => {
        if (!undo) return
        if (undo.sessionId !== props.sessionId) {
          setUndo(null)
          return
        }
        if (hasStructuredInput) {
          setUndo(null)
          return
        }
        if (text === undo.applied || text === undo.previous) return
        setUndo(null)
      }, [text, props.sessionId, undo, hasStructuredInput])

      useEffect(() => {
        if (open) {
          const area = sourceRef.current
          if (area) {
            area.focus()
            try { area.setSelectionRange(area.value.length, area.value.length) } catch (_error) { /* ignore */ }
          }
        }
      }, [open])

      useEffect(() => {
        if (wasOpenRef.current && !open) {
          const button = buttonRef.current
          if (button) button.focus()
        }
        wasOpenRef.current = open
      }, [open])

      const closeDialog = useCallback(() => {
        setOpen(false)
        setNotice(null)
      }, [])

      const openDialog = useCallback(() => {
        if (!canWrite || inputBusy) return
        setSource(cleanText(text))
        setResult('')
        setNotice(null)
        setOpen(true)
      }, [canWrite, inputBusy, text])

      const updateTier = useCallback((nextTier) => {
        setPrefs(previous => {
          const next = { ...previous, tier: nextTier }
          savePrefs(next)
          return next
        })
        setResult('')
        setNotice(null)
      }, [])

      const toggleStt = useCallback(() => {
        setPrefs(previous => {
          const next = { ...previous, stt: !previous.stt }
          savePrefs(next)
          return next
        })
        setResult('')
        setNotice(null)
      }, [])

      const onSourceChange = useCallback((event) => {
        setSource(event.target.value)
        setResult('')
        setNotice(null)
      }, [])

      const rewrite = useCallback(() => {
        const input = cleanText(source).trim()
        if (!input) {
          setResult('')
          setNotice({ kind: 'error', text: t('error.empty') })
          return
        }
        try {
          const output = xqcifyEngine.rewrite(input, { tier: prefs.tier, stt: prefs.stt })
          if (typeof output !== 'string' || output.trim() === '') throw new Error('The rule engine returned an empty result.')
          setResult(output)
          setNotice({ kind: 'ok', text: t('notice.rewritten') })
        } catch (error) {
          setResult('')
          setNotice({ kind: 'error', text: tf('error.rewrite', { message: errorMessage(error) }) })
          console.error('[dsh-xqcify] rewrite failed:', error)
        }
      }, [source, prefs.tier, prefs.stt])

      const copyResult = useCallback(async () => {
        if (!result) return
        try {
          if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
            throw new Error('Clipboard API is unavailable.')
          }
          await navigator.clipboard.writeText(result)
          setNotice({ kind: 'ok', text: t('notice.copied') })
        } catch (error) {
          setNotice({ kind: 'error', text: tf('error.copy', { message: errorMessage(error) }) })
        }
      }, [result])

      const applyResult = useCallback(() => {
        if (!result || !canWrite || inputBusy || result === text || hasStructuredDraft) return
        const previous = text
        try {
          inputActions.setDraft(result)
        } catch (error) {
          setNotice({ kind: 'error', text: tf('error.apply', { message: errorMessage(error) }) })
          return
        }
        setUndo({ previous, applied: result, sessionId: props.sessionId })
        setOpen(false)
        setNotice(null)
      }, [result, canWrite, inputBusy, text, inputActions, props.sessionId, hasStructuredDraft])

      const undoApply = useCallback(() => {
        if (!undo || !canWrite || inputBusy || hasStructuredInput) return
        try {
          inputActions.setDraft(undo.previous)
        } catch (error) {
          setSource(cleanText(undo.previous))
          setResult('')
          setNotice({ kind: 'error', text: tf('error.apply', { message: errorMessage(error) }) })
          setOpen(true)
          return
        }
        setUndo(null)
        setOpen(false)
        setNotice(null)
        const button = buttonRef.current
        if (button) button.focus()
      }, [undo, canWrite, inputBusy, inputActions, hasStructuredInput])

      const onTierKeyDown = useCallback((event) => {
        const key = event.key
        if (key !== 'ArrowRight' && key !== 'ArrowDown' && key !== 'ArrowLeft' && key !== 'ArrowUp') return
        event.preventDefault()
        const current = TIER_ORDER.indexOf(prefs.tier)
        const step = key === 'ArrowRight' || key === 'ArrowDown' ? 1 : -1
        const next = TIER_ORDER[(current + step + TIER_ORDER.length) % TIER_ORDER.length]
        updateTier(next)
        const group = event.currentTarget
        const nextButton = Array.from(group.querySelectorAll('[role="radio"]')).find(node => node.getAttribute('data-tier') === next)
        if (nextButton) nextButton.focus()
      }, [prefs.tier, updateTier])

      const onPortalKeyDown = useCallback((event) => {
        if (!open) return
        if (event.isComposing || event.keyCode === 229) return
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          closeDialog()
          return
        }
        if (event.key !== 'Tab') return
        const dialog = dialogRef.current
        if (!dialog) return
        const focusable = Array.from(dialog.querySelectorAll(
          'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ))
        if (focusable.length === 0) {
          event.preventDefault()
          dialog.focus()
          return
        }
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        const active = document.activeElement
        if (active === dialog) {
          event.preventDefault()
          ;(event.shiftKey ? last : first).focus()
          return
        }
        if (event.shiftKey) {
          if (active === first || !dialog.contains(active)) {
            event.preventDefault()
            last.focus()
          }
        } else if (active === last || !dialog.contains(active)) {
          event.preventDefault()
          first.focus()
        }
      }, [open, closeDialog])

      const onBackdropMouseDown = useCallback((event) => {
        if (event.target === event.currentTarget) closeDialog()
      }, [closeDialog])

      const blocked = !canWrite || inputBusy
      const triggerTitle = blocked ? t('button.busy') : t('button.open')
      const cleanSource = cleanText(source)
      const alreadyApplied = result !== '' && result === text
      const canApply = result !== '' && canWrite && !inputBusy && !alreadyApplied && !hasStructuredDraft
      const applyTitle = alreadyApplied
        ? t('button.alreadyApplied')
        : hasStructuredDraft ? t('button.structuredBlocked') : t('button.apply')
      const tierOptions = TIER_ORDER.map(id => ({
        id,
        label: t('tier.' + id + '.label'),
        desc: t('tier.' + id + '.desc'),
      }))

      return h('span', { className: 'dsh-xq-slot', 'data-dsh-xqcify': 'slot' },
        h('button', {
          ref: buttonRef,
          type: 'button',
          className: 'dsh-xq-trigger',
          title: triggerTitle,
          'aria-label': triggerTitle,
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          disabled: blocked,
          onClick: openDialog,
          'data-dsh-xqcify': 'trigger',
        }, h(Glyph, { size: 18 })),
        undo ? h('button', {
          type: 'button',
          className: 'dsh-xq-undo',
          title: t('button.undo'),
          'aria-label': t('button.undo'),
          disabled: blocked,
          onClick: undoApply,
          'data-dsh-xqcify': 'undo',
        }, h(UndoGlyph, { size: 15 })) : null,
        open && Portal ? h(Portal, { onKeyDownCapture: onPortalKeyDown },
          h('div', { className: 'dsh-xq-backdrop', onMouseDown: onBackdropMouseDown },
            h('section', {
              ref: dialogRef,
              className: 'dsh-xq-dialog',
              role: 'dialog',
              'aria-modal': 'true',
              'aria-labelledby': titleId,
              'aria-describedby': descId,
              tabIndex: -1,
              'data-dsh-xqcify': 'dialog',
            },
            h('header', { className: 'dsh-xq-head' },
              h('div', { className: 'dsh-xq-title-wrap' },
                h('span', { className: 'dsh-xq-mark', 'aria-hidden': true }, h(Glyph, { size: 22 })),
                h('div', { className: 'dsh-xq-heading' },
                  h('h2', { id: titleId, className: 'dsh-xq-title' }, t('dialog.title')),
                  h('p', { id: descId, className: 'dsh-xq-subtitle' }, t('dialog.subtitle')),
                ),
              ),
              h('button', {
                type: 'button',
                className: 'dsh-xq-iconbtn',
                onClick: closeDialog,
                'aria-label': t('button.close'),
                title: t('button.close'),
              }, h(CloseGlyph, { size: 16 })),
            ),
            draftNotice ? h('p', {
              className: 'dsh-xq-notice is-warning dsh-xq-structured',
              role: 'note',
            }, draftNotice) : null,
            h('div', { className: 'dsh-xq-source' },
              h('label', { className: 'dsh-xq-label', htmlFor: sourceId }, t('field.source')),
              h('textarea', {
                id: sourceId,
                ref: sourceRef,
                className: 'dsh-xq-textarea',
                value: source,
                rows: 5,
                placeholder: t('field.sourcePlaceholder'),
                onChange: onSourceChange,
                spellCheck: false,
                autoCapitalize: 'off',
                autoCorrect: 'off',
              }),
              h('div', { className: 'dsh-xq-meta' },
                h('span', null, t('field.sourceHint')),
                h('span', { className: 'dsh-xq-count' }, tf('field.count', { count: cleanSource.length })),
              ),
            ),
            h('div', { className: 'dsh-xq-controls' },
              h('div', { className: 'dsh-xq-control' },
                h('div', { className: 'dsh-xq-control-head' },
                  h('span', { className: 'dsh-xq-label' }, t('field.style')),
                  h('span', { className: 'dsh-xq-hint' }, t('field.styleHint')),
                ),
                h('div', {
                  className: 'dsh-xq-segment',
                  role: 'radiogroup',
                  'aria-label': t('field.style'),
                  onKeyDown: onTierKeyDown,
                }, tierOptions.map(item => h('button', {
                  key: item.id,
                  type: 'button',
                  role: 'radio',
                  'aria-checked': prefs.tier === item.id,
                  tabIndex: prefs.tier === item.id ? 0 : -1,
                  className: 'dsh-xq-tier',
                  'data-tier': item.id,
                  onClick: () => updateTier(item.id),
                },
                h('span', { className: 'dsh-xq-tier-name' }, item.label),
                h('span', { className: 'dsh-xq-tier-desc' }, item.desc),
                ))),
              ),
              h('div', { className: 'dsh-xq-toggle-row' },
                h('div', { className: 'dsh-xq-toggle-copy' },
                  h('div', { className: 'dsh-xq-label' }, t('field.stt')),
                  h('div', { className: 'dsh-xq-hint' }, t('field.sttHint')),
                ),
                h('button', {
                  type: 'button',
                  role: 'switch',
                  'aria-checked': prefs.stt,
                  'aria-label': t('field.stt'),
                  className: 'dsh-xq-switch' + (prefs.stt ? ' is-on' : ''),
                  onClick: toggleStt,
                }, h('span', { className: 'dsh-xq-knob' })),
              ),
            ),
            h('div', { className: 'dsh-xq-actionbar' },
              h('button', {
                type: 'button',
                className: 'dsh-xq-btn dsh-xq-btn-primary',
                onClick: rewrite,
                disabled: cleanSource.trim().length === 0,
              }, t('button.rewrite')),
              h('span', { className: 'dsh-xq-actionhint' }, t('field.rewriteHint')),
            ),
            result ? h('div', { className: 'dsh-xq-result' },
              h('div', { className: 'dsh-xq-result-head' },
                h('span', { className: 'dsh-xq-label' }, t('field.result')),
                h('span', { className: 'dsh-xq-badge' }, tf('badge.tier', { tier: t('tier.' + prefs.tier + '.label') })),
                h('span', { className: 'dsh-xq-badge dsh-xq-badge-muted' }, prefs.stt ? t('badge.sttOn') : t('badge.sttOff')),
              ),
              h('textarea', {
                className: 'dsh-xq-textarea dsh-xq-output',
                readOnly: true,
                value: result,
                rows: 7,
                'aria-label': t('field.result'),
                spellCheck: false,
              }),
              h('div', { className: 'dsh-xq-result-actions' },
                h('button', { type: 'button', className: 'dsh-xq-btn', onClick: copyResult }, t('button.copy')),
                h('button', {
                  type: 'button',
                  className: 'dsh-xq-btn dsh-xq-btn-primary',
                  onClick: applyResult,
                  disabled: !canApply,
                  title: applyTitle,
                }, alreadyApplied ? t('button.alreadyApplied') : t('button.apply')),
              ),
            ) : null,
            notice ? h('p', {
              className: 'dsh-xq-notice' + (notice.kind === 'error' ? ' is-error' : ''),
              role: notice.kind === 'error' ? 'alert' : 'status',
            }, notice.text) : null,
            h('footer', { className: 'dsh-xq-footer' },
              h('span', null, t('footer.local')),
              h('span', null, t('footer.version')),
            ),
            ),
          ),
        ) : null,
      )
    }

    const CSS = `
.dsh-xq-slot,.dsh-xq-dialog{--dsh-xq-muted:color-mix(in srgb,var(--dsw-alias-label-primary) 78%,var(--dsw-alias-label-secondary))}
.dsh-xq-slot{display:inline-flex;align-items:center;gap:2px;flex:none}
.dsh-xq-trigger,.dsh-xq-undo{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsh-xq-muted);cursor:pointer;font:inherit;transition:background-color .15s ease,color .15s ease}
.dsh-xq-trigger:hover:not(:disabled),.dsh-xq-undo:hover:not(:disabled),.dsh-xq-trigger[aria-expanded="true"]{background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary)}
.dsh-xq-trigger:focus-visible,.dsh-xq-undo:focus-visible,.dsh-xq-iconbtn:focus-visible,.dsh-xq-btn:focus-visible,.dsh-xq-tier:focus-visible,.dsh-xq-switch:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dsh-xq-trigger:disabled,.dsh-xq-undo:disabled{opacity:.45;cursor:not-allowed}
.dsh-xq-trigger svg,.dsh-xq-undo svg{display:block}
.dsh-xq-backdrop{position:fixed;inset:0;z-index:1300;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;background:color-mix(in srgb,var(--dsw-alias-bg-base) 72%,transparent);backdrop-filter:blur(4px)}
.dsh-xq-dialog{width:min(680px,100%);max-height:calc(100dvh - 48px);overflow-y:auto;box-sizing:border-box;padding:20px 22px 18px;border:1px solid var(--dsw-alias-border-l1);border-radius:16px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:14px;line-height:1.5;box-shadow:0 24px 64px color-mix(in srgb,var(--dsw-alias-label-secondary) 22%,transparent);outline:none}
.dsh-xq-dialog *{box-sizing:border-box}
.dsh-xq-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:16px}
.dsh-xq-title-wrap{display:flex;align-items:center;gap:12px;min-width:0}
.dsh-xq-mark{display:grid;place-items:center;flex:none;width:36px;height:36px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dsh-xq-heading{min-width:0}
.dsh-xq-title{margin:0;font-size:16px;line-height:24px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-xq-subtitle{margin:2px 0 0;font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-iconbtn{display:inline-flex;align-items:center;justify-content:center;flex:none;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsh-xq-muted);cursor:pointer;font:inherit}
.dsh-xq-iconbtn:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dsh-xq-source{display:flex;flex-direction:column;gap:6px}
.dsh-xq-label{font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-xq-hint{font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-textarea{display:block;width:100%;min-height:104px;max-height:240px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:1.55;resize:vertical;outline:none}
.dsh-xq-textarea::placeholder{color:var(--dsh-xq-muted);opacity:1}
.dsh-xq-textarea:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 18%,transparent)}
.dsh-xq-output{min-height:132px;max-height:220px;background:var(--dsw-alias-bg-layer-1)}
.dsh-xq-meta{display:flex;justify-content:space-between;gap:12px;font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-count{font-variant-numeric:tabular-nums;white-space:nowrap}
.dsh-xq-controls{display:flex;flex-direction:column;gap:14px;margin-top:16px}
.dsh-xq-control-head{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.dsh-xq-segment{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.dsh-xq-tier{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:transparent;color:var(--dsh-xq-muted);font:inherit;text-align:left;cursor:pointer;transition:background-color .15s ease,border-color .15s ease}
.dsh-xq-tier:hover{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2)}
.dsh-xq-tier[aria-checked="true"]{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);box-shadow:inset 0 0 0 1px var(--dsw-alias-brand-primary)}
.dsh-xq-tier-name{font-size:13px;line-height:20px;font-weight:600;color:var(--dsw-alias-label-primary)}
.dsh-xq-tier-desc{font-size:11px;line-height:16px;color:var(--dsh-xq-muted)}
.dsh-xq-toggle-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px}
.dsh-xq-toggle-copy{min-width:0}
.dsh-xq-switch{position:relative;flex:none;width:38px;height:22px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:var(--dsw-alias-bg-layer-2);cursor:pointer;transition:background-color .15s ease,border-color .15s ease}
.dsh-xq-switch.is-on{background:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-label-primary)}
.dsh-xq-knob{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-label-primary);transition:transform .15s ease,background-color .15s ease}
.dsh-xq-switch.is-on .dsh-xq-knob{transform:translateX(16px);background:var(--dsw-alias-bg-base)}
.dsh-xq-actionbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:16px}
.dsh-xq-btn{display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:6px 14px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;font-weight:500;line-height:20px;cursor:pointer;transition:background-color .15s ease,opacity .15s ease}
.dsh-xq-btn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent)}
.dsh-xq-btn-primary{border-color:var(--dsw-alias-label-primary);background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base)}
.dsh-xq-btn-primary:hover:not(:disabled){background:var(--dsw-alias-label-primary);opacity:.88}
.dsh-xq-btn:disabled{opacity:.45;cursor:not-allowed}
.dsh-xq-actionhint{font-size:12px;line-height:18px;color:var(--dsh-xq-muted)}
.dsh-xq-result{margin-top:16px;padding-top:16px;border-top:1px solid var(--dsw-alias-border-l1)}
.dsh-xq-result-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
.dsh-xq-badge{display:inline-flex;align-items:center;padding:1px 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:11px;font-weight:500;line-height:18px}
.dsh-xq-badge-muted{color:var(--dsh-xq-muted)}
.dsh-xq-result-actions{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:10px}
.dsh-xq-notice{margin:12px 0 0;padding:8px 10px;border:1px solid var(--dsw-alias-border-l1);border-left:3px solid var(--dsw-alias-state-success-primary);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;line-height:18px}
.dsh-xq-notice.is-error{border-left-color:var(--dsw-alias-state-error-primary)}
.dsh-xq-notice.is-warning{border-left-color:var(--dsw-alias-state-warn-primary)}
.dsh-xq-structured{margin:0 0 16px}
.dsh-xq-footer{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:16px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l1);font-size:11px;line-height:16px;color:var(--dsh-xq-muted)}
@media (max-width:640px){.dsh-xq-backdrop{align-items:flex-end;padding:10px}.dsh-xq-dialog{width:100%;max-height:calc(100dvh - 20px);padding:16px 14px 14px;border-radius:14px}.dsh-xq-segment{grid-template-columns:1fr}.dsh-xq-tier{flex-direction:row;align-items:baseline;gap:8px}.dsh-xq-result-actions .dsh-xq-btn{flex:1}}
@media (prefers-reduced-motion:reduce){.dsh-xq-trigger,.dsh-xq-undo,.dsh-xq-tier,.dsh-xq-switch,.dsh-xq-knob,.dsh-xq-btn{transition:none}}
`

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, LOCALES), 'dsh-xqcify: dictionaries')
      try {
        boundTranslate = ctx.locale.bind(NS)
      } catch (error) {
        console.error('[dsh-xqcify] locale binding failed:', error)
      }
      ctx.effect(() => {
        const style = document.createElement('style')
        style.dataset.plugin = NS
        style.textContent = CSS
        document.head.appendChild(style)
        return () => { style.remove() }
      }, 'dsh-xqcify: styles')
      ctx.slots.inject('conversation.input.right', () => ctx.slots.register({
        name: 'conversation.input.right',
        id: 'xqcify',
        order: 21,
        label: () => t('button.open'),
        locale: NS,
      }, XQcifyButton))
    }

    return {
      inject: ['slots', 'locale'],
      apply,
    }
  },
})
