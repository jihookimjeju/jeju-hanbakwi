// 캐릭터(해녀 숨비 · 바다 지킴이 바당이)와 이야기하는 상자. 질문을 누르면 대답이 바뀝니다.
// AI 를 쓰지 않고 미리 적어 둔 대답만 보여 줍니다. 화면에서 AI 를 직접 부르지 않는 규칙 때문이에요. (웹 NpcTalk.tsx 와 같음)
import 'package:flutter/material.dart';

import '../models/content.dart';
import '../theme.dart';
import 'common.dart';

class NpcTalk extends StatefulWidget {
  const NpcTalk({
    super.key,
    required this.name,
    required this.emoji,
    required this.badge,
    required this.greeting,
    required this.talks,
    required this.note,
  });
  final String name;
  final String emoji;
  final Color badge;
  final Speech greeting;
  final List<Speech> talks;
  final String note;

  @override
  State<NpcTalk> createState() => _NpcTalkState();
}

class _NpcTalkState extends State<NpcTalk> {
  int? _index; // null 이면 인사

  @override
  Widget build(BuildContext context) {
    final answer = _index == null ? widget.greeting : widget.talks[_index!];
    return Box(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              CircleAvatar(radius: 22, backgroundColor: widget.badge, child: Text(widget.emoji, style: const TextStyle(fontSize: 20))),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(widget.name, style: const TextStyle(fontWeight: FontWeight.w700)),
                    if (answer.q.isNotEmpty) Text('Q. ${answer.q}', style: const TextStyle(fontSize: 12, color: AppColors.muted)),
                    const SizedBox(height: 4),
                    Text(answer.main),
                    if (answer.sub != null) ...[
                      const SizedBox(height: 4),
                      Text(answer.sub!, style: const TextStyle(fontSize: 13, color: AppColors.secondary)),
                    ],
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: [
              for (var i = 0; i < widget.talks.length; i++)
                ActionChip(
                  label: Text(widget.talks[i].q, style: const TextStyle(fontFamily: 'Pretendard', fontSize: 13)),
                  backgroundColor: i == _index ? AppColors.mist : AppColors.surface,
                  onPressed: () => setState(() => _index = i),
                ),
            ],
          ),
          const SizedBox(height: 8),
          Text(widget.note, style: const TextStyle(fontSize: 11, color: AppColors.muted)),
        ],
      ),
    );
  }
}
