import { CONFIG } from '../config.js';
import { SpriteLoader } from '../core/spriteLoader.js';
import { SpriteAnimator } from '../core/animator.js';

export class PlayerVisuals {
  constructor() {
    const cfg = CONFIG.PLAYER;

    this.animator = new SpriteAnimator(cfg.FRAME_WIDTH, cfg.FRAME_HEIGHT, cfg.SCALE);
    this.animator.frameInterval = cfg.FRAME_INTERVAL;
    this.lastAttack = null;
    this.poseProgress = 0;

    for (const [animName, animData] of Object.entries({
      crouch: {src: 'assets/sprites/courier/crouch.png', frames: 7},
      crouch_walk: {src:'assets/sprites/courier/crouch_walk_82x64.png', frames:10, frameWidth:82, duration:900},
      crouch_kick: {src:'assets/sprites/courier/crouch_kick.png', frames:10, duration:480, loop:false, playToEnd:true},
      bag_attack: {src:'assets/sprites/courier/bag_attack.png', frames:12, duration:720, loop:false, playToEnd:true},
      ...cfg.ANIMATIONS
    })) {
      SpriteLoader.loadCleanSprite(
        animName === 'crouch' ? animData.src + (animData.src.includes('?') ? '&' : '?') + 'v=7b' : animData.src,
        cfg.REMOVE_MAGENTA,
        (cleanedSheet) => {
          const frames = animName === 'crouch'
            ? Math.floor(cleanedSheet.width / (animData.frameWidth || cfg.FRAME_WIDTH)) : animData.frames;
          if (!(frames > 0)) return;
          this.animator.addAnimation(animName, cleanedSheet, frames, animData);
        }
      );
    }
  }

  // Длительность цикла задана в конфиге и не зависит от разгона.
  update(player, isMovingHorizontally, sprintProgress, deltaTime) {
    const a = this.animator;
    a.flipX = player.facing === -1;
    const c = player.combat;
    const attack = c.isAttacking ? c.attackType : null;
    const restart = !!attack && (attack !== this.lastAttack || c.attackTimer > this.lastTimer);
    this.lastAttack = attack;
    this.lastTimer = c.attackTimer;
    // Поза и высота хитбокса используют одну шкалу от 0 до 1.
    const pose = CONFIG.PLAYER.ANIMATIONS.crouch || {};
    if (Number.isFinite(player.crouchProgress)) {
      this.poseProgress = Math.min(1, Math.max(0, player.crouchProgress));
    } else {
      // Совместимость с версией Player, в которой есть только isCrouching.
      const ms = deltaTime * 1000;
      const duration = pose.duration > 0 ? pose.duration : (pose.interval || 0) * (pose.frames || 7) || 300;
      const reverse = pose.reverseDuration > 0 ? pose.reverseDuration : 400;
      this.poseProgress = player.isCrouching
        ? Math.min(1, this.poseProgress + ms / duration)
        : pose.reverseOnRelease === false ? 0 : Math.max(0, this.poseProgress - ms / reverse);
    }
    const hit = player.health < this.previousHealth;
    this.previousHealth = player.health;
    const action = {bag: 'bag_attack', kick: 'crouch_kick', punch: 'punch'}[attack];
    if (a.currentAnimName !== 'crouch') a.update(deltaTime * 1000);
    if (action && a.hasAnimation(action)) {
      a.play(action, restart);
      return;
    }
    const current = a.animations[a.currentAnimName];
    const finishing = current?.playToEnd && !current.loop && !a.finished && !hit &&
      player.health !== 0 && (player.isGrounded || a.currentAnimName === 'bag_attack');
    // Завершаем взмах даже в воздухе и при посадке. Таймер попадания остаётся в PlayerCombat.
    if (finishing && a.currentAnimName === 'bag_attack') return;
    if (finishing && a.currentAnimName === 'crouch_kick') return;
    if (this.poseProgress > 1e-8 && a.hasAnimation('crouch')) {
      if (this.poseProgress >= 0.999 && isMovingHorizontally && a.hasAnimation('crouch_walk')) {
        a.play('crouch_walk');
      } else {
        a.play('crouch');
        a.currentFrame = Math.round(this.poseProgress * (a.animations.crouch.totalFrames - 1));
      }
      return;
    }
    if (finishing) return;
    const next = !player.isGrounded && a.hasAnimation('jump') ? 'jump'
      : isMovingHorizontally && player.isGrounded && a.hasAnimation('run') ? 'run'
      : a.hasAnimation('idle') ? 'idle' : 'run';
    a.play(next);
  }

  // Отрисовка тела курьера и рамки хитбокса
  draw(ctx, player) {
    const cfg = CONFIG.PLAYER;
    const anim = this.animator.animations[this.animator.currentAnimName];
    if (anim) {
      const finalWidth = anim.width * cfg.SCALE;
      const finalHeight = anim.height * cfg.SCALE;

      const drawX = Math.round(player.x + (player.width - finalWidth) / 2);
      const drawY = Math.round((player.y + player.height) - finalHeight + cfg.SPRITE_OFFSET_Y);

      this.animator.draw(ctx, drawX, drawY);
    } else {
      ctx.fillStyle = cfg.BODY_COLOR;
      ctx.fillRect(Math.round(player.x), Math.round(player.y), player.width, player.height);
    }

    if (cfg.SHOW_HITBOX) {
      ctx.strokeStyle = '#FFD300';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(player.x), Math.round(player.y), player.width, player.height);
    }
  }
}
