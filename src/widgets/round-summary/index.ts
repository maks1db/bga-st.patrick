/**
 * Виджет: итоговая таблица раунда (змеи / реликвии / здоровье).
 * Модальное окно: размытый бэкдроп поверх стола, клик по бэкдропу или ×
 * закрывает. Собирается из уведомлений подсчёта; HP читается из уже
 * обновлённых счётчиков — показываем HP на НАЧАЛО раунда (счётчик +
 * полученный урон), урон — красным «(↓N)» в скобках. Змеи — сумма укусов
 * открытой зоны игрока (вторая колонка): змеиная карта = 1, семёрки
 * креста/арфы = 3. Живёт до закрытия или до таблицы следующего раунда;
 * при reload не восстанавливается (авторитетная запись — журнал).
 */
import type { Game } from '../../app/Game';
import { cardBites } from '../../entities/card';

export function showRoundSummary(game: Game, relics: Record<string, number>, losses: Record<string, number>): void {
    document.getElementById('stp-round-summary')?.remove();
    const rows = Object.values(game.gamedatas.players).map(p => {
        const pid = parseInt(p.id, 10);
        const hpEl = document.getElementById(`stp-hp-${pid}`);
        const hp = hpEl ? parseInt(hpEl.textContent ?? '0', 10) : parseInt(p.score, 10);
        const relic = parseInt(String(relics[pid] ?? 0), 10);
        const bites = (game.snakeCards[pid] ?? []).reduce((sum, c) => sum + cardBites(c), 0);
        const dmg = parseInt(String(losses[pid] ?? 0), 10);
        const hpStart = hp + dmg; // счётчик уже после подсчёта — возвращаем HP на начало раунда
        return `<tr>
            <td class="stp-rs-name" style="color:#${p.color}">${p.name}</td>
            <td>${bites}</td>
            <td>${relic}</td>
            <td class="${hp <= 0 ? 'stp-rs-dead' : ''}">${hpStart}${dmg > 0 ? ` <span class="stp-rs-dmg">(↓${dmg})</span>` : ''}</td>
        </tr>`;
    }).join('');
    document.body.insertAdjacentHTML('beforeend', `
        <div id="stp-round-summary">
            <div class="stp-rs-backdrop"></div>
            <div class="stp-rs-dialog">
                <div class="stp-rs-head">
                    <span>${_('Round summary')}</span>
                    <button class="stp-rs-close" id="stp-rs-close" type="button" title="${_('Close')}">×</button>
                </div>
                <table class="stp-rs-table">
                    <tr>
                        <th>${_('Player')}</th>
                        <th><span class="stp-elt stp-elt-snake stp-elt-sm" title="${_('Snake bites')}"></span></th>
                        <th><span class="stp-elt stp-elt-relic stp-elt-sm" title="${_('Relics')}"></span></th>
                        <th><span class="stp-elt stp-elt-heart stp-elt-sm" title="${_('Health')}"></span></th>
                    </tr>
                    ${rows}
                </table>
            </div>
        </div>`);
    const close = () => document.getElementById('stp-round-summary')?.remove();
    document.getElementById('stp-rs-close')!.addEventListener('click', close);
    document.querySelector('#stp-round-summary .stp-rs-backdrop')!.addEventListener('click', close);
}
