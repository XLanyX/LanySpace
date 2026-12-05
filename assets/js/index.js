const sky_bg = document.querySelector('.sky_bg');

const page_transition = document.querySelector('#page_transition');
let page_is_navigating = false;
let page_loading_done = false;
const page_loading_timer = window.setTimeout(() => {
    if (!page_loading_done && page_transition) {
        page_transition.classList.add('show_loading');
    }
}, 1000);

function page_cover_max() {
    return Math.hypot(window.innerWidth / 2, window.innerHeight / 2) + 4;
}

function set_page_cover(radius) {
    page_transition.style.setProperty('--cover_radius', `${Math.max(0, radius)}px`);
}

function animate_page_cover(from, to, duration, done) {
    const started = performance.now();

    function frame(now) {
        const progress = Math.min(1, (now - started) / duration);
        const eased = 0.5 - Math.cos(Math.PI * progress) / 2;
        set_page_cover(from + (to - from) * eased);

        if (progress < 1) {
            requestAnimationFrame(frame);
        } else if (done) {
            done();
        }
    }

    requestAnimationFrame(frame);
}

function finish_page_loading() {
    page_loading_done = true;
    window.clearTimeout(page_loading_timer);
    if (!page_transition) return;

    if (page_transition.classList.contains('show_loading')) {
        page_transition.classList.add('is_leaving');
    }

    animate_page_cover(0, page_cover_max(), 500, () => {
        page_transition.classList.add('is_open');
        page_transition.setAttribute('aria-hidden', 'true');
    });
}

function start_page_navigation(url) {
    if (page_is_navigating || !page_transition) return;

    page_is_navigating = true;
    page_transition.classList.remove('is_open');
    page_transition.classList.add('is_closing');
    page_transition.setAttribute('aria-hidden', 'false');
    animate_page_cover(page_cover_max(), 0, 500, () => {
        window.location.href = url;
    });
}

window.addEventListener('resize', () => {
    if (page_transition && page_transition.classList.contains('is_open') && !page_is_navigating) {
        set_page_cover(page_cover_max());
    }
});


const main_img = document.querySelector('.main_img');
const main_sides = document.querySelectorAll('.main_side');
const stone_img = document.querySelector('.stone_img');
const lany_img = document.querySelector('.lany_img');
const lany_leg_1 = document.querySelector('#lany_leg_1');
const lany_leg_2 = document.querySelector('#lany_leg_2');
const lany_feet = document.querySelector('#lany_feet');
const lany_ear_left = document.querySelector('#lany_ear_left');
const lany_ear_right = document.querySelector('#lany_ear_right');
const lany_face = document.querySelector('#lany_face');
const lany_wheat = document.querySelector('#lany_wheat');
const lany_bag = document.querySelector('#lany_bag');
const lany_phone = document.querySelector('#lany_phone');
const lany_portfolio = document.querySelector('#lany_portfolio');
const wheat_lb = document.querySelector('#wheat_lb');
const wheat_rb = document.querySelector('#wheat_rb');
const wheat_lt = document.querySelector('#wheat_lt');
const wheat_rt = document.querySelector('#wheat_rt');
const coin_string = document.querySelector('#coin_string');
const coin = document.querySelector('#coin');

const button_overlay = document.querySelector('#button_overlay');
const donate_modal = document.querySelector('#donate_modal');
const donate_close = document.querySelector('#donate_close');
const button_pointer = { x: -1, y: -1, active: false };
const button_elements = {
    myself: [lany_img, lany_leg_1, lany_leg_2, lany_feet, lany_ear_left, lany_ear_right, lany_face, lany_wheat],
    portfolio: [lany_portfolio],
    media: [lany_phone],
    donate: [coin]
};
const button_alpha = new Map();
let button_overlay_ctx = null;
let button_hover = null;
let button_render_time = 0;
let button_pixel_ratio = 1;
let button_overlay_active = false;

const main_path = 'assets/img/index/1/bg/main.webp';
const lany_path = 'assets/img/index/1/lany/main.webp';
const lany_leg_1_path = 'assets/img/index/1/lany/leg_1.webp';
const lany_leg_2_path = 'assets/img/index/1/lany/leg_2.webp';
const lany_feet_path = 'assets/img/index/1/lany/feet.webp';
const lany_ear_left_path = 'assets/img/index/1/lany/ear/left.webp';
const lany_ear_right_path = 'assets/img/index/1/lany/ear/right.webp';
const lany_face_path = 'assets/img/index/1/lany/face_dup.webp';
const lany_wheat_path = 'assets/img/index/1/lany/wheat.webp';
const bag_path = 'assets/img/index/1/bag.webp';
const phone_path = 'assets/img/index/1/buttons/phone.webp';
const portfolio_path = 'assets/img/index/1/buttons/portfolio.webp';
const wheat_lb_path = 'assets/img/index/1/wheat/lb.webp';
const wheat_rb_path = 'assets/img/index/1/wheat/rb.webp';
const wheat_lt_path = 'assets/img/index/1/wheat/lt.webp';
const wheat_rt_path = 'assets/img/index/1/wheat/rt.webp';
const coin_string_path = 'assets/img/index/1/buttons/coin_string.webp';
const coin_path = 'assets/img/index/1/buttons/coin.webp';
const infinity_path = 'assets/img/index/1/bg/infinity.webp';
const stone_names = [
    'coal.webp',
    'copper.webp',
    'diamond.webp',
    'emerald.webp',
    'gold.webp',
    'iron.webp',
    'lapis.webp',
    'redstone.webp',
    'stone.webp'
];
const sky_path = 'assets/img/index/1/bg/sky.webp';
const image_points = {
    main: {
        stone: { x: 495, y: 436 },
        lany: { x: 927, y: 541 },
        bag: { x: 506, y: 556 },
        phone: { x: 1021, y: 935 },
        portfolio: { x: 543, y: 899 },
        wheat_lb: { x: 79, y: 1079 },
        wheat_rb: { x: 1837, y: 1079 },
        wheat_lt: { x: 33, y: 1079 },
        wheat_rt: { x: 1887, y: 1079 }
    },
    stone: {
        main: { x: 202, y: 214 }
    },
    lany: {
        main: { x: 396, y: 361 },
        ear_left: { x: 170, y: 305 },
        ear_right: { x: 295, y: 251 },
        face: { x: 243, y: 270 },
        leg_1: { x: 579, y: 465 }
    },
    leg_1: {
        lany: { x: 60, y: 282 },
        leg_2: { x: 39, y: 26 }
    },
    leg_2: {
        leg_1: { x: 36, y: 171 },
        feet: { x: 381, y: 103 }
    },
    feet: {
        leg_2: { x: 33, y: 111 }
    },
    ear_left: {
        lany: { x: 68, y: 42 }
    },
    ear_right: {
        lany: { x: 25, y: 30 }
    },
    face: {
        lany: { x: 98, y: 68 },
        lany_wheat: { x: 140, y: 96 }
    },
    lany_wheat: {
        face: { x: 1, y: 118 }
    },
    bag: {
        main: { x: 197, y: 75 }
    },
    phone: {
        main: { x: 70, y: 30 }
    },
    portfolio: {
        main: { x: 234, y: 93 }
    },
    wheat_lb: {
        main: { x: 7, y: 303 }
    },
    wheat_rb: {
        main: { x: 326, y: 316 }
    },
    wheat_lt: {
        main: { x: 15, y: 536 }
    },
    wheat_rt: {
        main: { x: 412, y: 558 },
        coin_string: { x: 11, y: 16 }
    },
    coin_string: {
        wheat_rt: { x: 1, y: 1 },
        coin: { x: 1, y: 243 }
    },
    coin: {
        coin_string: { x: 132, y: 0 }
    }
};

let main_data = null;
let stone_data = null;
let lany_data = null;
let lany_leg_1_data = null;
let lany_leg_2_data = null;
let lany_feet_data = null;
let lany_ear_left_data = null;
let lany_ear_right_data = null;
let lany_face_data = null;
let lany_wheat_data = null;
let bag_data = null;
let phone_data = null;
let portfolio_data = null;
let wheat_lb_data = null;
let wheat_rb_data = null;
let wheat_lt_data = null;
let wheat_rt_data = null;
let coin_string_data = null;
let coin_data = null;
let sky_image = null;
let main_ready = false;
let stone_ready = false;
let lany_ready = false;
let lany_leg_1_ready = false;
let lany_leg_2_ready = false;
let lany_feet_ready = false;
let lany_ear_left_ready = false;
let lany_ear_right_ready = false;
let lany_face_ready = false;
let lany_wheat_ready = false;
let bag_ready = false;
let phone_ready = false;
let portfolio_ready = false;
let wheat_lb_ready = false;
let wheat_rb_ready = false;
let wheat_lt_ready = false;
let wheat_rt_ready = false;
let coin_string_ready = false;
let coin_ready = false;
let lany_leg_1_pos = null;
let wheat_rt_pos = null;
let coin_string_pos = null;
let lany_scale = 1;

function load_image(src) {
    return new Promise(resolve => {
        const img = new Image();
        let done = false;

        const finish = result => {
            if (done) return;
            done = true;
            resolve(result);
        };

        img.onload = async () => {
            if (typeof img.decode === 'function') {
                try {
                    await img.decode();
                } catch (e) {
                }
            }

            finish(img.naturalWidth && img.naturalHeight ? img : null);
        };

        img.onerror = () => finish(null);
        img.src = src;

        if (img.complete) {
            finish(img.naturalWidth && img.naturalHeight ? img : null);
        }
    });
}

async function set_image(element, src, name) {
    if (!src) return false;

    return new Promise(resolve => {
        let done = false;

        const finish = result => {
            if (done) return;
            done = true;
            element.onload = null;
            element.onerror = null;

            if (!result) {
                element.style.visibility = 'hidden';
                console.error(`Не удалось отобразить изображение: ${name}`);
            }

            resolve(result);
        };

        element.onload = async () => {
            if (typeof element.decode === 'function') {
                try {
                    await element.decode();
                } catch (e) {
                }
            }

            finish(element.naturalWidth > 0 && element.naturalHeight > 0);
        };

        element.onerror = () => finish(false);
        element.src = src;

        if (element.complete) {
            finish(element.naturalWidth > 0 && element.naturalHeight > 0);
        }
    });
}

async function load_sprite(element, src) {
    const ready = await set_image(element, src, src);

    if (!ready) return null;

    return {
        src,
        source: src,
        width: element.naturalWidth,
        height: element.naturalHeight
    };
}

async function load_random_stone() {
    const names = [...stone_names];

    for (let i = names.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [names[i], names[j]] = [names[j], names[i]];
    }

    for (const name of names) {
        const src = `assets/img/index/1/stone/${name}`;
        const data = await load_sprite(stone_img, src);

        if (data) return data;
    }

    console.error('Не удалось загрузить ни один вариант камня');
    return null;
}

function set_sky() {
    if (!sky_image || !sky_image.naturalWidth) return;

    const sky_w = sky_image.naturalWidth * (window.innerHeight / sky_image.naturalHeight);

    sky_bg.style.setProperty('--sky_start', `${-sky_w}px`);
    sky_bg.style.setProperty('--sky_time', `${sky_w / 40}s`);
}

function set_main() {
    if (!main_data || !main_ready) return;

    const scale = window.innerHeight / main_data.height;
    const main_w = main_data.width * scale;
    const main_left = (window.innerWidth - main_w) / 2;
    const right_left = main_left + main_w;

    main_img.style.width = `${main_w}px`;
    main_img.style.height = `${window.innerHeight}px`;
    main_img.style.left = '50%';

    main_sides[0].style.width = `${Math.max(0, main_left)}px`;
    main_sides[1].style.left = `${Math.max(0, right_left)}px`;
    main_sides[1].style.width = `${Math.max(0, window.innerWidth - right_left)}px`;

    main_img.style.visibility = 'visible';
    set_stone();
    set_lany();
    set_main_parts();
}

function set_main_parts() {
    if (!main_data || !main_ready) {
        lany_bag.style.visibility = 'hidden';
        lany_phone.style.visibility = 'hidden';
        lany_portfolio.style.visibility = 'hidden';
        wheat_lb.style.visibility = 'hidden';
        wheat_rb.style.visibility = 'hidden';
        wheat_lt.style.visibility = 'hidden';
        wheat_rt.style.visibility = 'hidden';
        coin_string.style.visibility = 'hidden';
        coin.style.visibility = 'hidden';
        wheat_rt_pos = null;
        coin_string_pos = null;
        return;
    }

    const scale = window.innerHeight / main_data.height;
    const main_w = main_data.width * scale;
    const main_left = (window.innerWidth - main_w) / 2;

    set_sprite_part(lany_bag, bag_data, bag_ready, image_points.main.bag, image_points.bag.main, main_left, 0, scale);
    set_sprite_part(lany_phone, phone_data, phone_ready, image_points.main.phone, image_points.phone.main, main_left, 0, scale);
    set_sprite_part(lany_portfolio, portfolio_data, portfolio_ready, image_points.main.portfolio, image_points.portfolio.main, main_left, 0, scale);
    set_sprite_part(wheat_lb, wheat_lb_data, wheat_lb_ready, image_points.main.wheat_lb, image_points.wheat_lb.main, main_left, 0, scale);
    set_sprite_part(wheat_rb, wheat_rb_data, wheat_rb_ready, image_points.main.wheat_rb, image_points.wheat_rb.main, main_left, 0, scale);
    set_sprite_part(wheat_lt, wheat_lt_data, wheat_lt_ready, image_points.main.wheat_lt, image_points.wheat_lt.main, main_left, 0, scale);
    wheat_rt_pos = set_sprite_part(wheat_rt, wheat_rt_data, wheat_rt_ready, image_points.main.wheat_rt, image_points.wheat_rt.main, main_left, 0, scale);

    if (wheat_rt_pos) {
        coin_string_pos = set_sprite_part(coin_string, coin_string_data, coin_string_ready, image_points.wheat_rt.coin_string, image_points.coin_string.wheat_rt, wheat_rt_pos.left, wheat_rt_pos.top, scale);
    } else {
        coin_string_pos = null;
        coin_string.style.visibility = 'hidden';
    }

    if (coin_string_pos) {
        set_sprite_part(coin, coin_data, coin_ready, image_points.coin_string.coin, image_points.coin.coin_string, coin_string_pos.left, coin_string_pos.top, scale);
    } else {
        coin.style.visibility = 'hidden';
    }
}

function set_stone() {
    if (!main_data || !stone_data || !main_ready || !stone_ready) return;

    const scale = window.innerHeight / main_data.height;
    const main_w = main_data.width * scale;
    const main_left = (window.innerWidth - main_w) / 2;
    const main_point = image_points.main.stone;
    const stone_point = image_points.stone.main;

    stone_img.style.width = `${stone_data.width * scale}px`;
    stone_img.style.height = `${stone_data.height * scale}px`;
    stone_img.style.left = `${main_left + (main_point.x - stone_point.x) * scale}px`;
    stone_img.style.top = `${(main_point.y - stone_point.y) * scale}px`;
    stone_img.style.visibility = 'visible';
}

function set_lany() {
    if (!main_data || !lany_data || !main_ready || !lany_ready) {
        lany_leg_1_pos = null;
        lany_leg_1.style.visibility = 'hidden';
        lany_leg_2.style.visibility = 'hidden';
        lany_feet.style.visibility = 'hidden';
        lany_ear_left.style.visibility = 'hidden';
        lany_ear_right.style.visibility = 'hidden';
        lany_face.style.visibility = 'hidden';
        lany_wheat.style.visibility = 'hidden';
        return;
    }

    const scale = window.innerHeight / main_data.height;
    lany_scale = scale;

    const main_w = main_data.width * scale;
    const main_left = (window.innerWidth - main_w) / 2;
    const main_point = image_points.main.lany;
    const lany_point = image_points.lany.main;
    const lany_left = main_left + (main_point.x - lany_point.x) * scale;
    const lany_top = (main_point.y - lany_point.y) * scale;

    lany_img.style.width = `${lany_data.width * scale}px`;
    lany_img.style.height = `${lany_data.height * scale}px`;
    lany_img.style.left = `${lany_left}px`;
    lany_img.style.top = `${lany_top}px`;
    lany_img.style.visibility = 'visible';

    lany_leg_1_pos = set_sprite_part(lany_leg_1, lany_leg_1_data, lany_leg_1_ready, image_points.lany.leg_1, image_points.leg_1.lany, lany_left, lany_top, scale);

    if (lany_leg_1_pos) {
        const leg_2_pos = set_sprite_part(lany_leg_2, lany_leg_2_data, lany_leg_2_ready, image_points.leg_1.leg_2, image_points.leg_2.leg_1, lany_leg_1_pos.left, lany_leg_1_pos.top, scale);

        if (leg_2_pos) {
            set_sprite_part(lany_feet, lany_feet_data, lany_feet_ready, image_points.leg_2.feet, image_points.feet.leg_2, leg_2_pos.left, leg_2_pos.top, scale);
        } else {
            lany_feet.style.visibility = 'hidden';
        }
    } else {
        lany_leg_2.style.visibility = 'hidden';
        lany_feet.style.visibility = 'hidden';
    }

    set_sprite_part(lany_ear_left, lany_ear_left_data, lany_ear_left_ready, image_points.lany.ear_left, image_points.ear_left.lany, lany_left, lany_top, scale);
    set_sprite_part(lany_ear_right, lany_ear_right_data, lany_ear_right_ready, image_points.lany.ear_right, image_points.ear_right.lany, lany_left, lany_top, scale);

    const face_pos = set_sprite_part(lany_face, lany_face_data, lany_face_ready, image_points.lany.face, image_points.face.lany, lany_left, lany_top, scale);

    if (face_pos) {
        set_sprite_part(lany_wheat, lany_wheat_data, lany_wheat_ready, image_points.face.lany_wheat, image_points.lany_wheat.face, face_pos.left, face_pos.top, scale);
    } else {
        lany_wheat.style.visibility = 'hidden';
    }
}

function set_sprite_part(element, data, ready, parent_point, part_point, parent_left, parent_top, scale) {
    if (!data || !ready || !parent_point || !part_point) {
        element.style.visibility = 'hidden';
        return null;
    }

    const part_left = parent_left + (parent_point.x - part_point.x) * scale;
    const part_top = parent_top + (parent_point.y - part_point.y) * scale;

    element.style.width = `${data.width * scale}px`;
    element.style.height = `${data.height * scale}px`;
    element.style.left = `${part_left}px`;
    element.style.top = `${part_top}px`;
    element.style.transformOrigin = `${part_point.x * scale}px ${part_point.y * scale}px`;
    element.style.visibility = 'visible';

    return { left: part_left, top: part_top };
}

async function init() {
    const [sky_result, infinity_result, main_result, stone_result, lany_result, leg_1_result, leg_2_result, feet_result, ear_left_result, ear_right_result, face_result, wheat_result, bag_result, phone_result, portfolio_result, wheat_lb_result, wheat_rb_result, wheat_lt_result, wheat_rt_result, coin_string_result, coin_result] = await Promise.all([
        load_image(sky_path),
        load_image(infinity_path),
        load_sprite(main_img, main_path),
        load_random_stone(),
        load_sprite(lany_img, lany_path),
        load_sprite(lany_leg_1, lany_leg_1_path),
        load_sprite(lany_leg_2, lany_leg_2_path),
        load_sprite(lany_feet, lany_feet_path),
        load_sprite(lany_ear_left, lany_ear_left_path),
        load_sprite(lany_ear_right, lany_ear_right_path),
        load_sprite(lany_face, lany_face_path),
        load_sprite(lany_wheat, lany_wheat_path),
        load_sprite(lany_bag, bag_path),
        load_sprite(lany_phone, phone_path),
        load_sprite(lany_portfolio, portfolio_path),
        load_sprite(wheat_lb, wheat_lb_path),
        load_sprite(wheat_rb, wheat_rb_path),
        load_sprite(wheat_lt, wheat_lt_path),
        load_sprite(wheat_rt, wheat_rt_path),
        load_sprite(coin_string, coin_string_path),
        load_sprite(coin, coin_path)
    ]);

    sky_image = sky_result;

    if (sky_image) {
        set_sky();
    } else {
        console.error(`Не удалось загрузить изображение: ${sky_path}`);
    }

    if (infinity_result) {
        main_sides.forEach(el => {
            el.style.backgroundImage = `url("${infinity_path}")`;
        });
    } else {
        main_sides.forEach(el => {
            el.style.backgroundImage = 'none';
        });
        console.error(`Не удалось загрузить изображение: ${infinity_path}`);
    }

    main_data = main_result;
    stone_data = stone_result;
    lany_data = lany_result;
    lany_leg_1_data = leg_1_result;
    lany_leg_2_data = leg_2_result;
    lany_feet_data = feet_result;
    lany_ear_left_data = ear_left_result;
    lany_ear_right_data = ear_right_result;
    lany_face_data = face_result;
    lany_wheat_data = wheat_result;
    bag_data = bag_result;
    phone_data = phone_result;
    portfolio_data = portfolio_result;
    wheat_lb_data = wheat_lb_result;
    wheat_rb_data = wheat_rb_result;
    wheat_lt_data = wheat_lt_result;
    wheat_rt_data = wheat_rt_result;
    coin_string_data = coin_string_result;
    coin_data = coin_result;

    [
        main_ready,
        stone_ready,
        lany_ready,
        lany_leg_1_ready,
        lany_leg_2_ready,
        lany_feet_ready,
        lany_ear_left_ready,
        lany_ear_right_ready,
        lany_face_ready,
        lany_wheat_ready,
        bag_ready,
        phone_ready,
        portfolio_ready,
        wheat_lb_ready,
        wheat_rb_ready,
        wheat_lt_ready,
        wheat_rt_ready,
        coin_string_ready,
        coin_ready
    ] = [
        main_data,
        stone_data,
        lany_data,
        lany_leg_1_data,
        lany_leg_2_data,
        lany_feet_data,
        lany_ear_left_data,
        lany_ear_right_data,
        lany_face_data,
        lany_wheat_data,
        bag_data,
        phone_data,
        portfolio_data,
        wheat_lb_data,
        wheat_rb_data,
        wheat_lt_data,
        wheat_rt_data,
        coin_string_data,
        coin_data
    ].map(Boolean);

    if (!main_ready) console.error(`Не удалось загрузить изображение: ${main_path}`);
    set_main();
    set_stone();
    set_lany();
    init_buttons();
}

window.addEventListener('resize', () => {
    set_sky();
    set_main();
    set_stone();
    set_lany();
});


function button_alpha_mask(element) {
    if (!element || !element.naturalWidth || !element.naturalHeight) return null;

    const canvas = document.createElement('canvas');
    canvas.width = element.naturalWidth;
    canvas.height = element.naturalHeight;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    try {
        ctx.drawImage(element, 0, 0);
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        const alpha = new Uint8Array(canvas.width * canvas.height);

        for (let i = 0; i < alpha.length; i++) {
            alpha[i] = pixels[i * 4 + 3];
        }

        return { width: canvas.width, height: canvas.height, alpha };
    } catch (e) {
        console.error('Не удалось подготовить область кнопки:', e);
        return null;
    }
}

function button_geometry(element) {
    if (!element) return null;

    const style = getComputedStyle(element);
    if (style.visibility === 'hidden') return null;

    const matrix = style.transform === 'none' ? new DOMMatrixReadOnly() : new DOMMatrixReadOnly(style.transform);
    const origin = style.transformOrigin.split(' ').map(value => parseFloat(value) || 0);

    return {
        left: parseFloat(style.left) || 0,
        top: parseFloat(style.top) || 0,
        width: parseFloat(style.width) || element.offsetWidth,
        height: parseFloat(style.height) || element.offsetHeight,
        origin_x: origin[0] || 0,
        origin_y: origin[1] || 0,
        a: matrix.a,
        b: matrix.b,
        c: matrix.c,
        d: matrix.d
    };
}

function button_hit(element, x, y) {
    const mask = button_alpha.get(element);
    if (!mask || !element.isConnected) return false;

    const g = button_geometry(element);
    if (!g || !g.width || !g.height) return false;

    const dx = x - g.left - g.origin_x;
    const dy = y - g.top - g.origin_y;
    const det = g.a * g.d - g.b * g.c;

    if (!det) return false;

    const local_x = (g.d * dx - g.c * dy) / det + g.origin_x;
    const local_y = (-g.b * dx + g.a * dy) / det + g.origin_y;

    if (local_x < 0 || local_y < 0 || local_x >= g.width || local_y >= g.height) return false;

    const px = Math.min(mask.width - 1, Math.floor(local_x / g.width * mask.width));
    const py = Math.min(mask.height - 1, Math.floor(local_y / g.height * mask.height));

    return mask.alpha[py * mask.width + px] > 12;
}

function get_button_at(x, y) {
    if (button_elements.donate.some(element => button_hit(element, x, y))) return 'donate';
    if (button_elements.portfolio.some(element => button_hit(element, x, y))) return 'portfolio';
    if (button_elements.media.some(element => button_hit(element, x, y))) return 'media';

    for (const element of button_elements.myself) {
        if (button_hit(element, x, y)) return 'myself';
    }

    return null;
}

function draw_button_element(ctx, element, geometry, offset_x, offset_y, ratio) {
    if (!geometry || !geometry.width || !geometry.height) return;

    ctx.save();
    ctx.translate((geometry.left + geometry.origin_x - offset_x) * ratio, (geometry.top + geometry.origin_y - offset_y) * ratio);
    ctx.transform(geometry.a, geometry.b, geometry.c, geometry.d, 0, 0);
    ctx.translate(-geometry.origin_x * ratio, -geometry.origin_y * ratio);
    ctx.drawImage(element, 0, 0, geometry.width * ratio, geometry.height * ratio);
    ctx.restore();
}

function render_button_surface(elements) {
    const visible = [];

    for (const element of elements) {
        if (!element || !element.naturalWidth) continue;

        const geometry = button_geometry(element);
        if (!geometry || !geometry.width || !geometry.height) continue;

        visible.push({
            element,
            geometry,
            rect: element.getBoundingClientRect()
        });
    }

    if (!visible.length) return false;

    const left = Math.max(0, Math.floor(Math.min(...visible.map(item => item.rect.left))));
    const top = Math.max(0, Math.floor(Math.min(...visible.map(item => item.rect.top))));
    const right = Math.min(window.innerWidth, Math.ceil(Math.max(...visible.map(item => item.rect.right))));
    const bottom = Math.min(window.innerHeight, Math.ceil(Math.max(...visible.map(item => item.rect.bottom))));
    const css_width = Math.max(1, right - left);
    const css_height = Math.max(1, bottom - top);
    const width = Math.max(1, Math.ceil(css_width * button_pixel_ratio));
    const height = Math.max(1, Math.ceil(css_height * button_pixel_ratio));

    if (button_overlay.width !== width) button_overlay.width = width;
    if (button_overlay.height !== height) button_overlay.height = height;

    button_overlay.style.left = `${left}px`;
    button_overlay.style.top = `${top}px`;
    button_overlay.style.width = `${css_width}px`;
    button_overlay.style.height = `${css_height}px`;

    button_overlay_ctx = button_overlay.getContext('2d');
    button_overlay_ctx.setTransform(1, 0, 0, 1, 0, 0);
    button_overlay_ctx.clearRect(0, 0, width, height);

    for (const item of visible) {
        draw_button_element(button_overlay_ctx, item.element, item.geometry, left, top, button_pixel_ratio);
    }

    button_overlay_ctx.globalCompositeOperation = 'source-in';
    button_overlay_ctx.fillStyle = 'rgba(255,255,255,0.5)';
    button_overlay_ctx.fillRect(0, 0, width, height);
    button_overlay_ctx.globalCompositeOperation = 'source-over';
    button_overlay.classList.add('is_visible');
    button_overlay_active = true;

    return true;
}

function clear_button_overlay() {
    if (!button_overlay) return;

    button_overlay.classList.remove('is_visible');
    button_overlay_active = false;
}

function reset_button_overlay() {
    if (!button_overlay || button_overlay.classList.contains('is_visible')) return;

    button_overlay.width = 1;
    button_overlay.height = 1;
    button_overlay.style.left = '0px';
    button_overlay.style.top = '0px';
    button_overlay.style.width = '0px';
    button_overlay.style.height = '0px';
    button_overlay_ctx = button_overlay.getContext('2d');
}

function update_button_overlay(now) {
    if (!button_overlay_ctx || now - button_render_time < 40) return;
    if (!button_pointer.active && !button_hover && !button_overlay_active) return;

    button_render_time = now;

    const modal_open = donate_modal.classList.contains('open');
    const next_hover = !modal_open && button_pointer.active ? get_button_at(button_pointer.x, button_pointer.y) : null;

    if (button_hover !== next_hover) {
        button_hover = next_hover;
        document.body.style.cursor = next_hover ? 'pointer' : 'default';
    }

    if (next_hover) {
        if (!render_button_surface(button_elements[next_hover])) clear_button_overlay();
    } else {
        clear_button_overlay();
    }
}

function resize_button_overlay() {
    if (!button_overlay) return;

    button_pixel_ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    clear_button_overlay();
    button_overlay_ctx = button_overlay.getContext('2d');
    button_render_time = 0;
}

function set_donate_background_inert(active) {
    for (const element of document.body.children) {
        if (element !== donate_modal) element.inert = active;
    }
}

function open_donate_modal() {
    button_hover = null;
    button_pointer.active = false;
    document.body.style.cursor = 'default';
    clear_button_overlay();
    set_donate_background_inert(true);
    donate_modal.classList.add('open');
    donate_modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('donate_modal_open');
    donate_close.focus();
}

function close_donate_modal() {
    donate_modal.classList.remove('open');
    donate_modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('donate_modal_open');
    set_donate_background_inert(false);
    button_pointer.active = false;
    button_hover = null;
    document.body.style.cursor = 'default';
}

function init_buttons() {
    button_overlay.addEventListener('transitionend', event => {
        if (event.propertyName === 'opacity') reset_button_overlay();
    });

    const all_elements = [...button_elements.myself, ...button_elements.portfolio, ...button_elements.media, ...button_elements.donate];

    for (const element of all_elements) {
        const mask = button_alpha_mask(element);
        if (mask) button_alpha.set(element, mask);
    }

    resize_button_overlay();

    window.addEventListener('pointermove', event => {
        if (donate_modal.classList.contains('open')) {
            button_pointer.active = false;
            return;
        }

        button_pointer.x = event.clientX;
        button_pointer.y = event.clientY;
        button_pointer.active = true;
    });

    window.addEventListener('pointerdown', event => {
        if (donate_modal.classList.contains('open')) return;

        button_pointer.x = event.clientX;
        button_pointer.y = event.clientY;
        button_pointer.active = true;
    });

    document.documentElement.addEventListener('pointerleave', () => {
        button_pointer.active = false;
        document.body.style.cursor = 'default';
    });

    document.addEventListener('click', event => {
        if (!page_transition.classList.contains('is_open') || page_is_navigating) return;
        if (donate_modal.classList.contains('open') || donate_modal.contains(event.target)) return;

        const target = get_button_at(event.clientX, event.clientY);
        if (!target) return;

        event.preventDefault();

        if (target === 'donate') {
            open_donate_modal();
        } else if (target === 'portfolio') {
            start_page_navigation('portfolio.html');
        } else if (target === 'media') {
            start_page_navigation('media.html');
        } else if (target === 'myself') {
            start_page_navigation('myself.html');
        }
    });

    donate_close.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        close_donate_modal();
    });

    donate_modal.addEventListener('click', event => {
        if (event.target === donate_modal) {
            event.preventDefault();
            event.stopPropagation();
            close_donate_modal();
        }
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && donate_modal.classList.contains('open')) {
            close_donate_modal();
        }
    });

    window.addEventListener('resize', resize_button_overlay);
}

function leg_angle(time, amplitude) {
    const phase = time % 4000;

    if (phase < 2000) {
        return amplitude * Math.cos(Math.PI * phase / 2000);
    }

    if (phase < 3000) {
        return -amplitude * Math.cos(Math.PI * (phase - 2000) / 1000);
    }

    return amplitude;
}

function rotate_point(x, y, angle) {
    const rad = angle * Math.PI / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    return {
        x: x * cos - y * sin,
        y: x * sin + y * cos
    };
}

function animate_parts(time) {
    const ear_angle = Math.sin(time * 0.000375) * 5;
    const wheat_angle = Math.sin(time * 0.0004 + 1.7) * 5;
    const leg_1_angle = leg_angle(time, 0.75);
    const leg_2_angle = -leg_angle(time, 0.75);
    const feet_angle = leg_angle(time, 3);
    const leg_2_world_angle = leg_1_angle + leg_2_angle;
    const feet_world_angle = leg_2_world_angle + feet_angle;

    lany_ear_left.style.transform = `rotate(${ear_angle}deg)`;
    lany_ear_right.style.transform = `rotate(${-ear_angle}deg)`;
    lany_wheat.style.transform = `rotate(${wheat_angle}deg)`;
    lany_leg_1.style.transform = `rotate(${leg_1_angle}deg)`;
    lany_leg_2.style.transform = `rotate(${leg_2_world_angle}deg)`;
    lany_feet.style.transform = `rotate(${feet_world_angle}deg)`;

    const wheat_lb_angle = Math.sin(time * 0.00031 + 0.6) * 2;
    const wheat_rb_angle = Math.sin(time * 0.00027 + 2.4) * 2;
    const wheat_lt_angle = Math.sin(time * 0.00035 + 4.1) * 3;
    const wheat_rt_angle = Math.sin(time * 0.00029 + 5.7) * 3;
    wheat_lb.style.transform = `rotate(${wheat_lb_angle}deg)`;
    wheat_rb.style.transform = `rotate(${wheat_rb_angle}deg)`;
    wheat_lt.style.transform = `rotate(${wheat_lt_angle}deg)`;
    wheat_rt.style.transform = `rotate(${wheat_rt_angle}deg)`;

    if (wheat_rt_pos && wheat_rt_data && coin_string_data && coin_data && coin_string_ready && coin_ready) {
        const wheat_rt_point_17 = image_points.wheat_rt.main;
        const wheat_rt_point_18 = image_points.wheat_rt.coin_string;
        const coin_string_point_18 = image_points.coin_string.wheat_rt;
        const coin_string_point_19 = image_points.coin_string.coin;
        const coin_point_19 = image_points.coin.coin_string;

        {
            const pivot_17 = {
                x: wheat_rt_pos.left + wheat_rt_point_17.x * lany_scale,
                y: wheat_rt_pos.top + wheat_rt_point_17.y * lany_scale
            };

            const offset_18 = rotate_point(
                (wheat_rt_point_18.x - wheat_rt_point_17.x) * lany_scale,
                (wheat_rt_point_18.y - wheat_rt_point_17.y) * lany_scale,
                wheat_rt_angle
            );

            const pivot_18 = {
                x: pivot_17.x + offset_18.x,
                y: pivot_17.y + offset_18.y
            };

            const coin_string_angle = -wheat_rt_angle;

            coin_string.style.left = `${pivot_18.x - coin_string_point_18.x * lany_scale}px`;
            coin_string.style.top = `${pivot_18.y - coin_string_point_18.y * lany_scale}px`;
            coin_string.style.transform = `rotate(${coin_string_angle}deg)`;

            const offset_19 = rotate_point(
                (coin_string_point_19.x - coin_string_point_18.x) * lany_scale,
                (coin_string_point_19.y - coin_string_point_18.y) * lany_scale,
                coin_string_angle
            );

            const pivot_19 = {
                x: pivot_18.x + offset_19.x,
                y: pivot_18.y + offset_19.y
            };

            coin.style.left = `${pivot_19.x - coin_point_19.x * lany_scale}px`;
            coin.style.top = `${pivot_19.y - coin_point_19.y * lany_scale}px`;
            coin.style.transform = 'none';
        }
    }

    if (lany_leg_1_pos && lany_leg_1_data && lany_leg_2_data && lany_feet_data) {
        const leg_1_point_7 = image_points.leg_1.lany;
        const leg_1_point_8 = image_points.leg_1.leg_2;
        const leg_2_point_8 = image_points.leg_2.leg_1;
        const leg_2_point_9 = image_points.leg_2.feet;
        const feet_point_9 = image_points.feet.leg_2;

        {
            const pivot_7 = {
                x: lany_leg_1_pos.left + leg_1_point_7.x * lany_scale,
                y: lany_leg_1_pos.top + leg_1_point_7.y * lany_scale
            };

            const offset_8 = rotate_point(
                (leg_1_point_8.x - leg_1_point_7.x) * lany_scale,
                (leg_1_point_8.y - leg_1_point_7.y) * lany_scale,
                leg_1_angle
            );

            const pivot_8 = {
                x: pivot_7.x + offset_8.x,
                y: pivot_7.y + offset_8.y
            };

            lany_leg_2.style.left = `${pivot_8.x - leg_2_point_8.x * lany_scale}px`;
            lany_leg_2.style.top = `${pivot_8.y - leg_2_point_8.y * lany_scale}px`;

            const offset_9 = rotate_point(
                (leg_2_point_9.x - leg_2_point_8.x) * lany_scale,
                (leg_2_point_9.y - leg_2_point_8.y) * lany_scale,
                leg_2_world_angle
            );

            const pivot_9 = {
                x: pivot_8.x + offset_9.x,
                y: pivot_8.y + offset_9.y
            };

            lany_feet.style.left = `${pivot_9.x - feet_point_9.x * lany_scale}px`;
            lany_feet.style.top = `${pivot_9.y - feet_point_9.y * lany_scale}px`;
        }
    }

    update_button_overlay(time);
    requestAnimationFrame(animate_parts);
}
requestAnimationFrame(animate_parts);
init().catch(error => {
    console.error('Ошибка загрузки LanySpace:', error);
}).finally(finish_page_loading);
