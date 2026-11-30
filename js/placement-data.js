/*
 * Story Hour Academy — Placement Game Curriculum Data
 *
 * All 75 phonograms (Units 1, 2, 3, 4, 5, 8, 9) plus Unit 6 (Syllable Types)
 * in the exact order taught in the curriculum. Shared-sound phonograms carry a
 * `soundGroup` key, and syllable words carry `containsTypes`, so multiple-choice
 * distractors are always unambiguous.
 */
(function (root) {
    'use strict';

    var S3 = 'https://storyhouracademy.s3.us-east-1.amazonaws.com/';
    var S3_SOUNDS = S3 + 'sounds/';
    var S3_WORDS = S3 + 'words/';

    var PLACEMENT_DATA = {
        instructionsAudioUrl: S3 + 'test1instructions.mp3',
        units: [
            {
                id: 'unit-1',
                number: 1,
                title: 'Single-Sound Consonants',
                subtitle: '16 consonant phonograms: b, d, f, h, j, k, l, m, n, p, qu, r, t, v, w, z',
                status: 'ready',
                unitUrl: '/unit-1',
                items: [
                    { id: 'b', display: 'b', ipa: '/b/', lessonNumber: 3, lessonTitle: 'Lesson 3: Letter b', lessonUrl: '/lesson-3', audioUrl: S3 + 'b.mp3', confusables: ['d', 'p', 'j'] },
                    { id: 'd', display: 'd', ipa: '/d/', lessonNumber: 4, lessonTitle: 'Lesson 4: Letter d', lessonUrl: '/lesson-4', audioUrl: S3 + 'd.mp3', confusables: ['b', 'p', 't'] },
                    { id: 'f', display: 'f', ipa: '/f/', lessonNumber: 5, lessonTitle: 'Lesson 5: Letter f', lessonUrl: '/lesson-5', audioUrl: S3 + 'f.mp3', confusables: ['v', 't', 'h'] },
                    { id: 'h', display: 'h', ipa: '/h/', lessonNumber: 6, lessonTitle: 'Lesson 6: Letter h', lessonUrl: '/lesson-6', audioUrl: S3 + 'h.mp3', confusables: ['n', 'b', 'k'] },
                    { id: 'j', display: 'j', ipa: '/dʒ/', lessonNumber: 7, lessonTitle: 'Lesson 7: Letter j', lessonUrl: '/lesson-7', audioUrl: S3 + 'j.mp3', confusables: ['l', 'b', 'p'] },
                    { id: 'k', display: 'k', ipa: '/k/', lessonNumber: 8, lessonTitle: 'Lesson 8: Letter k', lessonUrl: '/lesson-8', audioUrl: S3 + 'k.mp3', confusables: ['h', 't', 'qu'] },
                    { id: 'l', display: 'l', ipa: '/l/', lessonNumber: 9, lessonTitle: 'Lesson 9: Letter l', lessonUrl: '/lesson-9', audioUrl: S3 + 'l.mp3', confusables: ['t', 'j', 'r'] },
                    { id: 'm', display: 'm', ipa: '/m/', lessonNumber: 10, lessonTitle: 'Lesson 10: Letter m', lessonUrl: '/lesson-10', audioUrl: S3 + 'm.mp3', confusables: ['n', 'w', 'h'] },
                    { id: 'n', display: 'n', ipa: '/n/', lessonNumber: 11, lessonTitle: 'Lesson 11: Letter n', lessonUrl: '/lesson-11', audioUrl: S3 + 'n.mp3', confusables: ['m', 'h', 'r'] },
                    { id: 'p', display: 'p', ipa: '/p/', lessonNumber: 12, lessonTitle: 'Lesson 12: Letter p', lessonUrl: '/lesson-12', audioUrl: S3 + 'p.mp3', confusables: ['b', 'd', 'qu'] },
                    { id: 'qu', display: 'qu', ipa: '/kw/', lessonNumber: 13, lessonTitle: 'Lesson 13: Phonogram qu', lessonUrl: '/lesson-13', audioUrl: S3 + 'qu.mp3', confusables: ['k', 'w', 'p'] },
                    { id: 'r', display: 'r', ipa: '/ɹ/', lessonNumber: 14, lessonTitle: 'Lesson 14: Letter r', lessonUrl: '/lesson-14', audioUrl: S3 + 'r.mp3', confusables: ['n', 'l', 'w'] },
                    { id: 't', display: 't', ipa: '/t/', lessonNumber: 15, lessonTitle: 'Lesson 15: Letter t', lessonUrl: '/lesson-15', audioUrl: S3 + 't.mp3', confusables: ['d', 'f', 'l'] },
                    { id: 'v', display: 'v', ipa: '/v/', lessonNumber: 16, lessonTitle: 'Lesson 16: Letter v', lessonUrl: '/lesson-16', audioUrl: S3 + 'v.mp3', confusables: ['w', 'f', 'z'] },
                    { id: 'w', display: 'w', ipa: '/w/', lessonNumber: 17, lessonTitle: 'Lesson 17: Letter w', lessonUrl: '/lesson-17', audioUrl: S3 + 'w.mp3', confusables: ['v', 'm', 'qu'] },
                    { id: 'z', display: 'z', ipa: '/z/', lessonNumber: 18, lessonTitle: 'Lesson 18: Letter z', lessonUrl: '/lesson-18', audioUrl: S3 + 'z.mp3', confusables: ['v', 'j', 'n'] }
                ]
            },
            {
                id: 'unit-2',
                number: 2,
                title: 'Consonant Digraphs',
                subtitle: '6 consonant digraphs: ck, ch, ng, sh, th, wh',
                status: 'ready',
                unitUrl: '/unit-2',
                items: [
                    { id: 'ck', display: 'ck', ipa: '/k/', lessonNumber: 23, lessonTitle: 'Lesson 23: Phonogram ck', lessonUrl: '/lesson-23', audioUrl: S3 + 'ck.mp3', confusables: ['ch', 'sh', 'ng'] },
                    { id: 'ch', display: 'ch', ipa: '/tʃ/, /k/, /ʃ/', lessonNumber: 24, lessonTitle: 'Lesson 24: Phonogram ch', lessonUrl: '/lesson-24', audioUrl: S3 + 'ch.mp3', confusables: ['sh', 'th', 'ck'] },
                    { id: 'ng', display: 'ng', ipa: '/ŋ/', lessonNumber: 25, lessonTitle: 'Lesson 25: Phonogram ng', lessonUrl: '/lesson-25', audioUrl: S3 + 'ng.mp3', confusables: ['ck', 'th', 'wh'] },
                    { id: 'sh', display: 'sh', ipa: '/ʃ/', lessonNumber: 26, lessonTitle: 'Lesson 26: Phonogram sh', lessonUrl: '/lesson-26', audioUrl: S3 + 'sh.mp3', confusables: ['ch', 'th', 'wh'] },
                    { id: 'th', display: 'th', ipa: '/θ/, /ð/', lessonNumber: 27, lessonTitle: 'Lesson 27: Phonogram th', lessonUrl: '/lesson-27', audioUrl: S3 + 'th.mp3', confusables: ['sh', 'ch', 'wh'] },
                    { id: 'wh', display: 'wh', ipa: '/w/, /h/', lessonNumber: 28, lessonTitle: 'Lesson 28: Phonogram wh', lessonUrl: '/lesson-28', audioUrl: S3 + 'wh.mp3', confusables: ['th', 'sh', 'ch'] }
                ]
            },
            {
                id: 'unit-3',
                number: 3,
                title: 'Multi-Letter Vowel Phonograms',
                subtitle: '19 vowel phonograms: ai, ay, eigh, ee, igh, oa, au, aw, oi, oy, ui, er, ir, ur, ar, or, wor, ear, our',
                status: 'ready',
                unitUrl: '/unit-3',
                items: [
                    { id: 'ai', display: 'ai', ipa: '/eɪ/', soundGroup: 'longa', lessonNumber: 33, lessonTitle: 'Lesson 33: Vowel Phonogram ai', lessonUrl: '/lesson-33', audioUrl: '/assets/audio/placement/ai-two-letter-a.mp3', confusables: ['ee', 'oa', 'oi'] },
                    { id: 'ay', display: 'ay', ipa: '/eɪ/', soundGroup: 'longa', lessonNumber: 34, lessonTitle: 'Lesson 34: Vowel Phonogram ay', lessonUrl: '/lesson-34', audioUrl: '/assets/audio/placement/ay-two-letter-a.mp3', confusables: ['oy', 'aw', 'ee'] },
                    { id: 'eigh', display: 'eigh', ipa: '/eɪ/', soundGroup: 'longa', lessonNumber: 35, lessonTitle: 'Lesson 35: Vowel Phonogram eigh', lessonUrl: '/lesson-35', audioUrl: '/assets/audio/placement/eigh-four-letter-a.mp3', confusables: ['igh', 'ear', 'our'] },
                    { id: 'ee', display: 'ee', ipa: '/i/', soundGroup: 'longe', lessonNumber: 36, lessonTitle: 'Lesson 36: Vowel Phonogram ee', lessonUrl: '/lesson-36', audioUrl: S3_SOUNDS + 'longe.mp3', confusables: ['ai', 'oa', 'er'] },
                    { id: 'igh', display: 'igh', ipa: '/aɪ/', soundGroup: 'longi', lessonNumber: 37, lessonTitle: 'Lesson 37: Vowel Phonogram igh', lessonUrl: '/lesson-37', audioUrl: '/assets/audio/placement/igh-long-i.mp3', confusables: ['eigh', 'ee', 'ui'] },
                    { id: 'oa', display: 'oa', ipa: '/oʊ/', soundGroup: 'longo', lessonNumber: 38, lessonTitle: 'Lesson 38: Vowel Phonogram oa', lessonUrl: '/lesson-38', audioUrl: S3_SOUNDS + 'longo.mp3', confusables: ['au', 'oi', 'or'] },
                    { id: 'au', display: 'au', ipa: '/ɔ/', soundGroup: 'broada', lessonNumber: 39, lessonTitle: 'Lesson 39: Vowel Phonogram au', lessonUrl: '/lesson-39', audioUrl: S3_SOUNDS + 'broada.mp3', confusables: ['oa', 'ai', 'ar'] },
                    { id: 'aw', display: 'aw', ipa: '/ɔ/', soundGroup: 'broada', lessonNumber: 40, lessonTitle: 'Lesson 40: Vowel Phonogram aw', lessonUrl: '/lesson-40', audioUrl: S3_SOUNDS + 'broada.mp3', confusables: ['ay', 'oy', 'ar'] },
                    { id: 'oi', display: 'oi', ipa: '/ɔɪ/', soundGroup: 'oioy', lessonNumber: 41, lessonTitle: 'Lesson 41: Vowel Phonogram oi', lessonUrl: '/lesson-41', audioUrl: S3_SOUNDS + 'oioysound.mp3', confusables: ['oa', 'ui', 'ai'] },
                    { id: 'oy', display: 'oy', ipa: '/ɔɪ/', soundGroup: 'oioy', lessonNumber: 42, lessonTitle: 'Lesson 42: Vowel Phonogram oy', lessonUrl: '/lesson-42', audioUrl: S3_SOUNDS + 'oioysound.mp3', confusables: ['ay', 'aw', 'or'] },
                    { id: 'ui', display: 'ui', ipa: '/u/', soundGroup: 'longoo', lessonNumber: 43, lessonTitle: 'Lesson 43: Vowel Phonogram ui', lessonUrl: '/lesson-43', audioUrl: S3_SOUNDS + 'longoo.mp3', confusables: ['oi', 'ur', 'ai'] },
                    { id: 'er', display: 'er', ipa: '/ɜɹ/', soundGroup: 'erirur', lessonNumber: 44, lessonTitle: 'Lesson 44: Vowel Phonogram er', lessonUrl: '/lesson-44', audioUrl: S3_SOUNDS + 'erirursound.mp3', confusables: ['ar', 'or', 'ear'] },
                    { id: 'ir', display: 'ir', ipa: '/ɜɹ/', soundGroup: 'erirur', lessonNumber: 45, lessonTitle: 'Lesson 45: Vowel Phonogram ir', lessonUrl: '/lesson-45', audioUrl: S3_SOUNDS + 'erirursound.mp3', confusables: ['ar', 'or', 'igh'] },
                    { id: 'ur', display: 'ur', ipa: '/ɜɹ/', soundGroup: 'erirur', lessonNumber: 46, lessonTitle: 'Lesson 46: Vowel Phonogram ur', lessonUrl: '/lesson-46', audioUrl: S3_SOUNDS + 'erirursound.mp3', confusables: ['or', 'ar', 'our'] },
                    { id: 'ar', display: 'ar', ipa: '/ɑɹ/', soundGroup: 'ar', lessonNumber: 47, lessonTitle: 'Lesson 47: Vowel Phonogram ar', lessonUrl: '/lesson-47', audioUrl: S3_SOUNDS + 'arsound.mp3', confusables: ['or', 'er', 'ear'] },
                    { id: 'or', display: 'or', ipa: '/ɔɹ/', soundGroup: 'or', lessonNumber: 48, lessonTitle: 'Lesson 48: Vowel Phonograms or and wor', lessonUrl: '/lesson-48', audioUrl: S3_SOUNDS + 'orsound.mp3', confusables: ['ar', 'wor', 'our'] },
                    { id: 'wor', display: 'wor', ipa: '/wɜɹ/', soundGroup: 'wor', lessonNumber: 48, lessonTitle: 'Lesson 48: Vowel Phonograms or and wor', lessonUrl: '/lesson-48', audioUrl: S3_SOUNDS + 'worsound.mp3', confusables: ['or', 'our', 'ear'] },
                    { id: 'ear', display: 'ear', ipa: '3 sounds', soundGroup: 'ear3', lessonNumber: 49, lessonTitle: 'Lesson 49: Vowel Phonogram ear', lessonUrl: '/lesson-49', audioUrl: S3_SOUNDS + 'ear3sounds.mp3', confusables: ['our', 'ar', 'er'] },
                    { id: 'our', display: 'our', ipa: '2 sounds', soundGroup: 'our2', lessonNumber: 50, lessonTitle: 'Lesson 50: Vowel Phonogram our', lessonUrl: '/lesson-50', audioUrl: S3_SOUNDS + 'our2sounds.mp3', confusables: ['or', 'wor', 'ear'] }
                ]
            },
            {
                id: 'unit-4',
                number: 4,
                title: 'Vowel Letters and Their Sounds',
                subtitle: '6 vowel letters: a, e, i, o, u, y',
                status: 'ready',
                unitUrl: '/unit-4',
                items: [
                    { id: 'a', display: 'a', ipa: 'Multi-sound', lessonNumber: 55, lessonTitle: 'Lesson 55: Letter a', lessonUrl: '/lesson-55', audioUrl: S3 + 'a.mp3', confusables: ['e', 'o', 'u'] },
                    { id: 'e', display: 'e', ipa: 'Multi-sound', lessonNumber: 56, lessonTitle: 'Lesson 56: Letter e', lessonUrl: '/lesson-56', audioUrl: S3 + 'e.mp3', confusables: ['i', 'a', 'y'] },
                    { id: 'i', display: 'i', ipa: 'Multi-sound', lessonNumber: 57, lessonTitle: 'Lesson 57: Letter i', lessonUrl: '/lesson-57', audioUrl: S3 + 'i.mp3', confusables: ['e', 'y', 'a'] },
                    { id: 'o', display: 'o', ipa: 'Multi-sound', lessonNumber: 58, lessonTitle: 'Lesson 58: Letter o', lessonUrl: '/lesson-58', audioUrl: S3 + 'o.mp3', confusables: ['a', 'u', 'e'] },
                    { id: 'u', display: 'u', ipa: 'Multi-sound', lessonNumber: 59, lessonTitle: 'Lesson 59: Letter u', lessonUrl: '/lesson-59', audioUrl: S3 + 'u.mp3', confusables: ['o', 'a', 'i'] },
                    { id: 'y', display: 'y', ipa: 'Multi-sound', lessonNumber: 60, lessonTitle: 'Lesson 60: Letter y', lessonUrl: '/lesson-60', audioUrl: S3 + 'y.mp3', confusables: ['i', 'e', 'u'] }
                ]
            },
            {
                id: 'unit-5',
                number: 5,
                title: 'Multi-Sound Consonant Letters',
                subtitle: '4 consonant letters: c, g, s, x',
                status: 'ready',
                unitUrl: '/unit-5',
                items: [
                    { id: 'c', display: 'c', ipa: '/k/, /s/', lessonNumber: 65, lessonTitle: 'Lesson 65: Letter c', lessonUrl: '/lesson-65', audioUrl: S3 + 'c.mp3', confusables: ['s', 'g', 'x'] },
                    { id: 'g', display: 'g', ipa: '/g/, /dʒ/', lessonNumber: 66, lessonTitle: 'Lesson 66: Letter g', lessonUrl: '/lesson-66', audioUrl: S3 + 'g.mp3', confusables: ['c', 's', 'x'] },
                    { id: 's', display: 's', ipa: '/s/, /z/', lessonNumber: 67, lessonTitle: 'Lesson 67: Letter s', lessonUrl: '/lesson-67', audioUrl: S3 + 's.mp3', confusables: ['c', 'x', 'g'] },
                    { id: 'x', display: 'x', ipa: '/ks/, /gz/, /z/', lessonNumber: 68, lessonTitle: 'Lesson 68: Letter x', lessonUrl: '/lesson-68', audioUrl: S3 + 'x.mp3', confusables: ['s', 'c', 'g'] }
                ]
            },
            {
                id: 'unit-6',
                number: 6,
                title: 'Syllable Types',
                subtitle: '6 syllable types across 12 words: closed, open, consonant-le, r-controlled, vowel-consonant-e, vowel team',
                kind: 'syllable',
                status: 'ready',
                unitUrl: '/unit-6',
                items: [
                    {
                        id: 'closed-pan',
                        display: 'pan',
                        ipa: 'Closed',
                        syllableType: 'closed',
                        syllableLabel: 'Closed Syllable',
                        containsTypes: ['closed'],
                        highlightParts: ['p', ['an']],
                        teachRule: 'A vowel closed in by a consonant makes a short sound.',
                        lessonNumber: 73,
                        lessonTitle: 'Lesson 73: Closed Syllables',
                        lessonUrl: '/lesson-73',
                        audioUrl: S3_WORDS + 'closed-syllable.mp3',
                        promptAudioUrl: '/assets/audio/placement/find-the-closed-syllable.mp3',
                        wordAudioUrl: S3_WORDS + 'pan.mp3',
                        confusables: ['vce-bake', 'open-he', 'team-sail']
                    },
                    {
                        id: 'closed-shack',
                        display: 'shack',
                        ipa: 'Closed',
                        syllableType: 'closed',
                        syllableLabel: 'Closed Syllable',
                        containsTypes: ['closed'],
                        highlightParts: ['sh', ['ack']],
                        teachRule: 'A vowel closed in by a consonant makes a short sound.',
                        lessonNumber: 73,
                        lessonTitle: 'Lesson 73: Closed Syllables',
                        lessonUrl: '/lesson-73',
                        audioUrl: S3_WORDS + 'closed-syllable.mp3',
                        promptAudioUrl: '/assets/audio/placement/find-the-closed-syllable.mp3',
                        wordAudioUrl: S3_WORDS + 'shack.mp3',
                        confusables: ['r-bird', 'vce-late', 'team-stay']
                    },
                    {
                        id: 'open-he',
                        display: 'he',
                        ipa: 'Open',
                        syllableType: 'open',
                        syllableLabel: 'Open Syllable',
                        containsTypes: ['open'],
                        highlightParts: ['h', ['e']],
                        teachRule: 'Ends in one vowel that says its long sound.',
                        lessonNumber: 74,
                        lessonTitle: 'Lesson 74: Open Syllables',
                        lessonUrl: '/lesson-74',
                        audioUrl: S3_WORDS + 'open-syllable.mp3',
                        promptAudioUrl: '/assets/audio/placement/find-the-open-syllable.mp3',
                        wordAudioUrl: S3_WORDS + 'he.mp3',
                        confusables: ['closed-pan', 'team-stay', 'vce-late']
                    },
                    {
                        id: 'open-so',
                        display: 'so',
                        ipa: 'Open',
                        syllableType: 'open',
                        syllableLabel: 'Open Syllable',
                        containsTypes: ['open'],
                        highlightParts: ['s', ['o']],
                        teachRule: 'Ends in one vowel that says its long sound.',
                        lessonNumber: 74,
                        lessonTitle: 'Lesson 74: Open Syllables',
                        lessonUrl: '/lesson-74',
                        audioUrl: S3_WORDS + 'open-syllable.mp3',
                        promptAudioUrl: '/assets/audio/placement/find-the-open-syllable.mp3',
                        wordAudioUrl: S3_WORDS + 'so.mp3',
                        confusables: ['closed-shack', 'r-fern', 'vce-bake']
                    },
                    {
                        id: 'cle-bubble',
                        display: 'bubble',
                        ipa: 'Consonant-le',
                        syllableType: 'consonant-le',
                        syllableLabel: 'Consonant-le Syllable',
                        containsTypes: ['closed', 'consonant-le'],
                        highlightParts: ['bub·', ['ble']],
                        teachRule: 'Ends with a consonant followed by le.',
                        lessonNumber: 75,
                        lessonTitle: 'Lesson 75: Consonant-LE Syllables',
                        lessonUrl: '/lesson-75',
                        audioUrl: S3_WORDS + 'consonant-le-syllable.mp3',
                        promptAudioUrl: '/assets/audio/placement/find-the-consonant-le-syllable.mp3',
                        wordAudioUrl: S3_WORDS + 'bubble.mp3',
                        confusables: ['vce-bake', 'vce-late', 'closed-shack']
                    },
                    {
                        id: 'cle-apple',
                        display: 'apple',
                        ipa: 'Consonant-le',
                        syllableType: 'consonant-le',
                        syllableLabel: 'Consonant-le Syllable',
                        containsTypes: ['closed', 'consonant-le'],
                        highlightParts: ['ap·', ['ple']],
                        teachRule: 'Ends with a consonant followed by le.',
                        lessonNumber: 75,
                        lessonTitle: 'Lesson 75: Consonant-LE Syllables',
                        lessonUrl: '/lesson-75',
                        audioUrl: S3_WORDS + 'consonant-le-syllable.mp3',
                        promptAudioUrl: '/assets/audio/placement/find-the-consonant-le-syllable.mp3',
                        wordAudioUrl: S3_WORDS + 'apple.mp3',
                        confusables: ['vce-late', 'team-sail', 'closed-pan']
                    },
                    {
                        id: 'r-bird',
                        display: 'bird',
                        ipa: 'R-Controlled',
                        syllableType: 'r-controlled',
                        syllableLabel: 'R-Controlled Syllable',
                        containsTypes: ['r-controlled'],
                        highlightParts: ['b', ['ir'], 'd'],
                        teachRule: 'A vowel followed by r changes the vowel sound.',
                        lessonNumber: 76,
                        lessonTitle: 'Lesson 76: R-Controlled Syllables',
                        lessonUrl: '/lesson-76',
                        audioUrl: S3_WORDS + 'r-controlled-syllable.mp3',
                        promptAudioUrl: '/assets/audio/placement/find-the-r-controlled-syllable.mp3',
                        wordAudioUrl: S3_WORDS + 'bird.mp3',
                        confusables: ['closed-pan', 'team-sail', 'cle-bubble']
                    },
                    {
                        id: 'r-fern',
                        display: 'fern',
                        ipa: 'R-Controlled',
                        syllableType: 'r-controlled',
                        syllableLabel: 'R-Controlled Syllable',
                        containsTypes: ['r-controlled'],
                        highlightParts: ['f', ['er'], 'n'],
                        teachRule: 'A vowel followed by r changes the vowel sound.',
                        lessonNumber: 76,
                        lessonTitle: 'Lesson 76: R-Controlled Syllables',
                        lessonUrl: '/lesson-76',
                        audioUrl: S3_WORDS + 'r-controlled-syllable.mp3',
                        promptAudioUrl: '/assets/audio/placement/find-the-r-controlled-syllable.mp3',
                        wordAudioUrl: S3_WORDS + 'fern.mp3',
                        confusables: ['closed-shack', 'vce-bake', 'team-stay']
                    },
                    {
                        id: 'vce-bake',
                        display: 'bake',
                        ipa: 'V-C-e',
                        syllableType: 'vowel-consonant-e',
                        syllableLabel: 'Vowel-Consonant-e Syllable',
                        containsTypes: ['vowel-consonant-e'],
                        highlightParts: ['b', ['a'], 'k', ['e']],
                        teachRule: 'Vowel + consonant + silent e makes the vowel long.',
                        lessonNumber: 77,
                        lessonTitle: 'Lesson 77: Vowel-Consonant-E Syllables',
                        lessonUrl: '/lesson-77',
                        audioUrl: S3_WORDS + 'vowel-consonant-e-syllable.mp3',
                        promptAudioUrl: '/assets/audio/placement/find-the-vowel-consonant-e-syllable.mp3',
                        wordAudioUrl: S3_WORDS + 'bake.mp3',
                        confusables: ['cle-bubble', 'team-sail', 'closed-pan']
                    },
                    {
                        id: 'vce-late',
                        display: 'late',
                        ipa: 'V-C-e',
                        syllableType: 'vowel-consonant-e',
                        syllableLabel: 'Vowel-Consonant-e Syllable',
                        containsTypes: ['vowel-consonant-e'],
                        highlightParts: ['l', ['a'], 't', ['e']],
                        teachRule: 'Vowel + consonant + silent e makes the vowel long.',
                        lessonNumber: 77,
                        lessonTitle: 'Lesson 77: Vowel-Consonant-E Syllables',
                        lessonUrl: '/lesson-77',
                        audioUrl: S3_WORDS + 'vowel-consonant-e-syllable.mp3',
                        promptAudioUrl: '/assets/audio/placement/find-the-vowel-consonant-e-syllable.mp3',
                        wordAudioUrl: S3_WORDS + 'late.mp3',
                        confusables: ['cle-apple', 'team-stay', 'open-he']
                    },
                    {
                        id: 'team-sail',
                        display: 'sail',
                        ipa: 'Vowel Team',
                        syllableType: 'vowel-team',
                        syllableLabel: 'Vowel Team Syllable',
                        containsTypes: ['vowel-team'],
                        highlightParts: ['s', ['ai'], 'l'],
                        teachRule: 'Two vowels team up together to make a vowel sound.',
                        lessonNumber: 78,
                        lessonTitle: 'Lesson 78: Vowel Team Syllables',
                        lessonUrl: '/lesson-78',
                        audioUrl: S3_WORDS + 'vowel-team-syllable.mp3',
                        promptAudioUrl: '/assets/audio/placement/find-the-vowel-team-syllable.mp3',
                        wordAudioUrl: S3_WORDS + 'sail.mp3',
                        confusables: ['vce-bake', 'closed-shack', 'r-bird']
                    },
                    {
                        id: 'team-stay',
                        display: 'stay',
                        ipa: 'Vowel Team',
                        syllableType: 'vowel-team',
                        syllableLabel: 'Vowel Team Syllable',
                        containsTypes: ['vowel-team'],
                        highlightParts: ['st', ['ay']],
                        teachRule: 'Two vowels team up together to make a vowel sound.',
                        lessonNumber: 78,
                        lessonTitle: 'Lesson 78: Vowel Team Syllables',
                        lessonUrl: '/lesson-78',
                        audioUrl: S3_WORDS + 'vowel-team-syllable.mp3',
                        promptAudioUrl: '/assets/audio/placement/find-the-vowel-team-syllable.mp3',
                        wordAudioUrl: S3_WORDS + 'stay.mp3',
                        confusables: ['open-so', 'vce-late', 'r-fern']
                    }
                ]
            },
            {
                id: 'unit-8',
                number: 8,
                title: 'More Single-Sound Phonograms',
                subtitle: '9 phonograms: tch, ph, rh, gh, gn, kn, wr, dg, aigh',
                status: 'ready',
                unitUrl: '/unit-8',
                items: [
                    { id: 'tch', display: 'tch', ipa: '/tʃ/', soundGroup: 'tch', lessonNumber: 84, lessonTitle: 'Lesson 84: Phonogram tch', lessonUrl: '/lesson-84', audioUrl: S3 + 'tch.mp3', confusables: ['dg', 'gh', 'ph'] },
                    { id: 'ph', display: 'ph', ipa: '/f/', soundGroup: 'f', lessonNumber: 85, lessonTitle: 'Lesson 85: Phonogram ph', lessonUrl: '/lesson-85', audioUrl: '/assets/audio/placement/ph.mp3', confusables: ['gh', 'rh', 'tch'] },
                    { id: 'rh', display: 'rh', ipa: '/ɹ/', soundGroup: 'r', lessonNumber: 86, lessonTitle: 'Lesson 86: Phonogram rh', lessonUrl: '/lesson-86', audioUrl: S3 + 'r.mp3', confusables: ['ph', 'gh', 'gn'] },
                    { id: 'gh', display: 'gh', ipa: '/g/', soundGroup: 'gh', lessonNumber: 87, lessonTitle: 'Lesson 87: Phonogram gh', lessonUrl: '/lesson-87', audioUrl: S3 + 'gh.mp3', confusables: ['gn', 'ph', 'dg'] },
                    { id: 'gn', display: 'gn', ipa: '/n/', soundGroup: 'n', lessonNumber: 88, lessonTitle: 'Lesson 88: Phonogram gn', lessonUrl: '/lesson-88', audioUrl: '/assets/audio/placement/gn.mp3', confusables: ['gh', 'wr', 'dg'] },
                    { id: 'kn', display: 'kn', ipa: '/n/', soundGroup: 'n', lessonNumber: 89, lessonTitle: 'Lesson 89: Phonogram kn', lessonUrl: '/lesson-89', audioUrl: '/assets/audio/placement/kn.mp3', confusables: ['wr', 'rh', 'gh'] },
                    { id: 'wr', display: 'wr', ipa: '/ɹ/', soundGroup: 'r', lessonNumber: 90, lessonTitle: 'Lesson 90: Phonogram wr', lessonUrl: '/lesson-90', audioUrl: '/assets/audio/placement/wr.mp3', confusables: ['kn', 'gn', 'ph'] },
                    { id: 'dg', display: 'dg', ipa: '/dʒ/', soundGroup: 'j', lessonNumber: 91, lessonTitle: 'Lesson 91: Phonogram dg', lessonUrl: '/lesson-91', audioUrl: S3 + 'j.mp3', confusables: ['gh', 'tch', 'gn'] },
                    { id: 'aigh', display: 'aigh', ipa: '/eɪ/', soundGroup: 'longa', lessonNumber: 92, lessonTitle: 'Lesson 92: Phonogram aigh', lessonUrl: '/lesson-92', audioUrl: S3_SOUNDS + 'longa.mp3', confusables: ['gh', 'tch', 'ph'] }
                ]
            },
            {
                id: 'unit-9',
                number: 9,
                title: 'More Multi-Sound Phonograms',
                subtitle: '15 phonograms: gu, oe, ou, ow, oo, ew, eu, eur, ea, eau, ei, ey, ie, augh, ough',
                status: 'ready',
                unitUrl: '/unit-9',
                items: [
                    { id: 'gu', display: 'gu', ipa: 'Multi-sound', lessonNumber: 97, lessonTitle: 'Lesson 97: Phonogram gu', lessonUrl: '/lesson-97', audioUrl: S3 + 'gu.mp3', confusables: ['eu', 'ou', 'eau'] },
                    { id: 'oe', display: 'oe', ipa: 'Multi-sound', lessonNumber: 98, lessonTitle: 'Lesson 98: Phonogram oe', lessonUrl: '/lesson-98', audioUrl: S3 + 'oe.mp3', confusables: ['oo', 'ou', 'ow'] },
                    { id: 'ou', display: 'ou', ipa: 'Multi-sound', lessonNumber: 99, lessonTitle: 'Lesson 99: Phonogram ou', lessonUrl: '/lesson-99', audioUrl: S3 + 'ou.mp3', confusables: ['ow', 'oo', 'ough'] },
                    { id: 'ow', display: 'ow', ipa: 'Multi-sound', lessonNumber: 100, lessonTitle: 'Lesson 100: Phonogram ow', lessonUrl: '/lesson-100', audioUrl: S3 + 'ow.mp3', confusables: ['ou', 'ew', 'oe'] },
                    { id: 'oo', display: 'oo', ipa: 'Multi-sound', lessonNumber: 101, lessonTitle: 'Lesson 101: Phonogram oo', lessonUrl: '/lesson-101', audioUrl: S3 + 'oo.mp3', confusables: ['ou', 'oe', 'ew'] },
                    { id: 'ew', display: 'ew', ipa: 'Multi-sound', soundGroup: 'ew', lessonNumber: 102, lessonTitle: 'Lesson 102: Phonogram ew', lessonUrl: '/lesson-102', audioUrl: S3 + 'ew.mp3', confusables: ['ow', 'oo', 'eau'] },
                    { id: 'eu', display: 'eu', ipa: 'Multi-sound', soundGroup: 'ew', lessonNumber: 103, lessonTitle: 'Lesson 103: Phonograms eu and eur', lessonUrl: '/lesson-103', audioUrl: S3 + 'ew.mp3', confusables: ['eur', 'eau', 'ou'] },
                    { id: 'eur', display: 'eur', ipa: '/ɜɹ/', lessonNumber: 103, lessonTitle: 'Lesson 103: Phonograms eu and eur', lessonUrl: '/lesson-103', audioUrl: S3 + 'eur.mp3', confusables: ['eau', 'eu', 'ou'] },
                    { id: 'ea', display: 'ea', ipa: 'Multi-sound', lessonNumber: 104, lessonTitle: 'Lesson 104: Phonogram ea', lessonUrl: '/lesson-104', audioUrl: S3 + 'ea.mp3', confusables: ['ei', 'ey', 'ie'] },
                    { id: 'eau', display: 'eau', ipa: 'Multi-sound', lessonNumber: 105, lessonTitle: 'Lesson 105: Phonogram eau', lessonUrl: '/lesson-105', audioUrl: S3 + 'eau.mp3', confusables: ['eur', 'eu', 'ea'] },
                    { id: 'ei', display: 'ei', ipa: 'Multi-sound', lessonNumber: 106, lessonTitle: 'Lesson 106: Phonogram ei', lessonUrl: '/lesson-106', audioUrl: S3 + 'ei.mp3', confusables: ['ie', 'ey', 'ea'] },
                    { id: 'ey', display: 'ey', ipa: 'Multi-sound', lessonNumber: 107, lessonTitle: 'Lesson 107: Phonogram ey', lessonUrl: '/lesson-107', audioUrl: S3 + 'ey.mp3', confusables: ['ei', 'ea', 'ie'] },
                    { id: 'ie', display: 'ie', ipa: 'Multi-sound', lessonNumber: 108, lessonTitle: 'Lesson 108: Phonogram ie', lessonUrl: '/lesson-108', audioUrl: S3 + 'ie.mp3', confusables: ['ei', 'ey', 'ea'] },
                    { id: 'augh', display: 'augh', ipa: 'Multi-sound', lessonNumber: 109, lessonTitle: 'Lesson 109: Phonogram augh', lessonUrl: '/lesson-109', audioUrl: S3 + 'augh.mp3', confusables: ['ough', 'eau', 'ou'] },
                    { id: 'ough', display: 'ough', ipa: 'Multi-sound', lessonNumber: 110, lessonTitle: 'Lesson 110: Phonogram ough', lessonUrl: '/lesson-110', audioUrl: S3 + 'ough.mp3', confusables: ['augh', 'ou', 'ow'] }
                ]
            }
        ]
    };

    root.PLACEMENT_DATA = PLACEMENT_DATA;
})(typeof window !== 'undefined' ? window : globalThis);
