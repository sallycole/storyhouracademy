/*
 * Story Hour Academy — Placement Game Curriculum Data
 *
 * Units and phonograms are listed in the exact order taught in the curriculum.
 * Start with Unit 1 active; Units 2–9 are structured as roadmap slots so
 * expanding after approval only requires adding each unit's item array.
 */
(function (root) {
    'use strict';

    var S3_BASE = 'https://storyhouracademy.s3.us-east-1.amazonaws.com/';

    var PLACEMENT_DATA = {
        instructionsAudioUrl: S3_BASE + 'test1instructions.mp3',
        units: [
            {
                id: 'unit-1',
                number: 1,
                title: 'Single-Sound Consonants',
                subtitle: '16 lowercase consonant phonograms in curriculum order',
                status: 'ready',
                unitUrl: '/unit-1',
                fallbackTestUrl: '/pretest-1',
                closeTheGapsId: 'pretest-1',
                items: [
                    {
                        id: 'b',
                        display: 'b',
                        ipa: '/b/',
                        lessonNumber: 3,
                        lessonTitle: 'Lesson 3: Letter b',
                        lessonUrl: '/lesson-3',
                        audioUrl: S3_BASE + 'b.mp3',
                        confusables: ['d', 'p', 'j']
                    },
                    {
                        id: 'd',
                        display: 'd',
                        ipa: '/d/',
                        lessonNumber: 4,
                        lessonTitle: 'Lesson 4: Letter d',
                        lessonUrl: '/lesson-4',
                        audioUrl: S3_BASE + 'd.mp3',
                        confusables: ['b', 'p', 't']
                    },
                    {
                        id: 'f',
                        display: 'f',
                        ipa: '/f/',
                        lessonNumber: 5,
                        lessonTitle: 'Lesson 5: Letter f',
                        lessonUrl: '/lesson-5',
                        audioUrl: S3_BASE + 'f.mp3',
                        confusables: ['v', 't', 'h']
                    },
                    {
                        id: 'h',
                        display: 'h',
                        ipa: '/h/',
                        lessonNumber: 6,
                        lessonTitle: 'Lesson 6: Letter h',
                        lessonUrl: '/lesson-6',
                        audioUrl: S3_BASE + 'h.mp3',
                        confusables: ['n', 'b', 'k']
                    },
                    {
                        id: 'j',
                        display: 'j',
                        ipa: '/dʒ/',
                        lessonNumber: 7,
                        lessonTitle: 'Lesson 7: Letter j',
                        lessonUrl: '/lesson-7',
                        audioUrl: S3_BASE + 'j.mp3',
                        confusables: ['l', 'b', 'p']
                    },
                    {
                        id: 'k',
                        display: 'k',
                        ipa: '/k/',
                        lessonNumber: 8,
                        lessonTitle: 'Lesson 8: Letter k',
                        lessonUrl: '/lesson-8',
                        audioUrl: S3_BASE + 'k.mp3',
                        confusables: ['h', 't', 'qu']
                    },
                    {
                        id: 'l',
                        display: 'l',
                        ipa: '/l/',
                        lessonNumber: 9,
                        lessonTitle: 'Lesson 9: Letter l',
                        lessonUrl: '/lesson-9',
                        audioUrl: S3_BASE + 'l.mp3',
                        confusables: ['t', 'j', 'r']
                    },
                    {
                        id: 'm',
                        display: 'm',
                        ipa: '/m/',
                        lessonNumber: 10,
                        lessonTitle: 'Lesson 10: Letter m',
                        lessonUrl: '/lesson-10',
                        audioUrl: S3_BASE + 'm.mp3',
                        confusables: ['n', 'w', 'h']
                    },
                    {
                        id: 'n',
                        display: 'n',
                        ipa: '/n/',
                        lessonNumber: 11,
                        lessonTitle: 'Lesson 11: Letter n',
                        lessonUrl: '/lesson-11',
                        audioUrl: S3_BASE + 'n.mp3',
                        confusables: ['m', 'h', 'r']
                    },
                    {
                        id: 'p',
                        display: 'p',
                        ipa: '/p/',
                        lessonNumber: 12,
                        lessonTitle: 'Lesson 12: Letter p',
                        lessonUrl: '/lesson-12',
                        audioUrl: S3_BASE + 'p.mp3',
                        confusables: ['b', 'd', 'qu']
                    },
                    {
                        id: 'qu',
                        display: 'qu',
                        ipa: '/kw/',
                        lessonNumber: 13,
                        lessonTitle: 'Lesson 13: Phonogram qu',
                        lessonUrl: '/lesson-13',
                        audioUrl: S3_BASE + 'qu.mp3',
                        confusables: ['k', 'w', 'p']
                    },
                    {
                        id: 'r',
                        display: 'r',
                        ipa: '/ɹ/',
                        lessonNumber: 14,
                        lessonTitle: 'Lesson 14: Letter r',
                        lessonUrl: '/lesson-14',
                        audioUrl: S3_BASE + 'r.mp3',
                        confusables: ['n', 'l', 'w']
                    },
                    {
                        id: 't',
                        display: 't',
                        ipa: '/t/',
                        lessonNumber: 15,
                        lessonTitle: 'Lesson 15: Letter t',
                        lessonUrl: '/lesson-15',
                        audioUrl: S3_BASE + 't.mp3',
                        confusables: ['d', 'f', 'l']
                    },
                    {
                        id: 'v',
                        display: 'v',
                        ipa: '/v/',
                        lessonNumber: 16,
                        lessonTitle: 'Lesson 16: Letter v',
                        lessonUrl: '/lesson-16',
                        audioUrl: S3_BASE + 'v.mp3',
                        confusables: ['w', 'f', 'z']
                    },
                    {
                        id: 'w',
                        display: 'w',
                        ipa: '/w/',
                        lessonNumber: 17,
                        lessonTitle: 'Lesson 17: Letter w',
                        lessonUrl: '/lesson-17',
                        audioUrl: S3_BASE + 'w.mp3',
                        confusables: ['v', 'm', 'qu']
                    },
                    {
                        id: 'z',
                        display: 'z',
                        ipa: '/z/',
                        lessonNumber: 18,
                        lessonTitle: 'Lesson 18: Letter z',
                        lessonUrl: '/lesson-18',
                        audioUrl: S3_BASE + 'z.mp3',
                        confusables: ['v', 'j', 'n']
                    }
                ]
            },
            {
                id: 'unit-2',
                number: 2,
                title: 'Consonant Digraphs',
                subtitle: 'ck, ch, ng, sh, th, wh',
                status: 'coming_soon',
                unitUrl: '/unit-2',
                fallbackTestUrl: '/pretest-3',
                items: []
            },
            {
                id: 'unit-3',
                number: 3,
                title: 'Multi-Letter Vowel Phonograms',
                subtitle: 'ai, ay, eigh, ee, igh, oa, au, aw, oi, oy, ui, er, ir, ur, ar, or, wor, ear, our',
                status: 'coming_soon',
                unitUrl: '/unit-3',
                fallbackTestUrl: '/pretest-4',
                items: []
            },
            {
                id: 'unit-4',
                number: 4,
                title: 'Vowel Letters and Their Sounds',
                subtitle: 'a, e, i, o, u, y',
                status: 'coming_soon',
                unitUrl: '/unit-4',
                fallbackTestUrl: '/pretest-5',
                items: []
            },
            {
                id: 'unit-5',
                number: 5,
                title: 'Multi-Sound Consonant Letters',
                subtitle: 'c, g, s, x',
                status: 'coming_soon',
                unitUrl: '/unit-5',
                fallbackTestUrl: '/pretest-6',
                items: []
            },
            {
                id: 'unit-6',
                number: 6,
                title: 'Syllable Types',
                subtitle: 'Closed, open, consonant-le, r-controlled, vowel-consonant-e, vowel team',
                status: 'coming_soon',
                unitUrl: '/unit-6',
                fallbackTestUrl: '/pretest-8',
                items: []
            },
            {
                id: 'unit-8',
                number: 8,
                title: 'More Single-Sound Phonograms',
                subtitle: 'tch, ph, rh, gh, gn, kn, wr, dg, aigh',
                status: 'coming_soon',
                unitUrl: '/unit-8',
                fallbackTestUrl: '/pretest-9',
                items: []
            },
            {
                id: 'unit-9',
                number: 9,
                title: 'More Multi-Sound Phonograms',
                subtitle: 'gu, oe, ou, ow, oo, ew, eu, eur, ea, eau, ei, ey, ie, augh, ough',
                status: 'coming_soon',
                unitUrl: '/unit-9',
                fallbackTestUrl: '/pretest-10',
                items: []
            }
        ]
    };

    root.PLACEMENT_DATA = PLACEMENT_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
