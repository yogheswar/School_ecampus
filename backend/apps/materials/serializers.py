from rest_framework import serializers
from .models import Subject, StudyMaterial


class StudyMaterialSerializer(serializers.ModelSerializer):
    """
    Serializer for individual StudyMaterial records.
    """

    category_display = serializers.CharField(source="get_category_display", read_only=True)
    file_attachment_url = serializers.SerializerMethodField()
    file_name = serializers.SerializerMethodField()
    file_size_formatted = serializers.SerializerMethodField()
    file_extension = serializers.SerializerMethodField()
    created_at_formatted = serializers.SerializerMethodField()

    class Meta:
        model = StudyMaterial
        fields = [
            "id",
            "category",
            "category_display",
            "title",
            "description",
            "chapter_or_unit",
            "file_attachment_url",
            "file_name",
            "file_size_formatted",
            "file_extension",
            "external_link",
            "target_section",
            "created_at",
            "created_at_formatted",
        ]

    def get_file_attachment_url(self, obj):
        if obj.file_attachment:
            try:
                request = self.context.get("request")
                if request:
                    return request.build_absolute_uri(obj.file_attachment.url)
            except Exception:
                pass
            return obj.file_attachment.url
        return None

    def get_file_name(self, obj):
        if obj.file_attachment:
            import os
            return os.path.basename(obj.file_attachment.name)
        return None

    def get_file_size_formatted(self, obj):
        if obj.file_attachment:
            try:
                size_bytes = obj.file_attachment.size
                if size_bytes < 1024:
                    return f"{size_bytes} B"
                elif size_bytes < 1024 * 1024:
                    return f"{round(size_bytes / 1024, 1)} KB"
                else:
                    return f"{round(size_bytes / (1024 * 1024), 1)} MB"
            except Exception:
                return None
        return None

    def get_file_extension(self, obj):
        if obj.file_attachment:
            import os
            _, ext = os.path.splitext(obj.file_attachment.name)
            return ext.lstrip(".").upper() if ext else "FILE"
        return None

    def get_created_at_formatted(self, obj):
        if obj.created_at:
            return obj.created_at.strftime("%d-%b-%Y")
        return ""


class SubjectListSerializer(serializers.ModelSerializer):
    """
    Serializer for the Subjects list grid view.
    """

    materials_count = serializers.SerializerMethodField()
    has_lab_sessions = serializers.SerializerMethodField()

    class Meta:
        model = Subject
        fields = [
            "id",
            "name",
            "code",
            "class_name",
            "icon",
            "description",
            "materials_count",
            "has_lab_sessions",
        ]

    def get_materials_count(self, obj):
        # Count published materials visible to all or specific section
        return getattr(obj, "visible_materials_count", obj.materials.filter(is_published=True).count())

    def get_has_lab_sessions(self, obj):
        # Flag indicating if this subject has lab sessions (IX/X)
        cn = (obj.class_name or "").strip().upper()
        return cn in {"IX", "X", "9", "10"}


class SubjectDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for Subject Detail view including categorized materials.
    """

    categories_count = serializers.SerializerMethodField()
    materials = serializers.SerializerMethodField()
    has_lab_sessions = serializers.SerializerMethodField()

    class Meta:
        model = Subject
        fields = [
            "id",
            "name",
            "code",
            "class_name",
            "icon",
            "description",
            "has_lab_sessions",
            "categories_count",
            "materials",
        ]

    def get_has_lab_sessions(self, obj):
        cn = (obj.class_name or "").strip().upper()
        return cn in {"IX", "X", "9", "10"}

    def get_categories_count(self, obj):
        student_section = self.context.get("student_section")
        is_high_school = self.get_has_lab_sessions(obj)

        qs = obj.materials.filter(is_published=True)
        if student_section:
            from django.db.models import Q
            qs = qs.filter(Q(target_section__isnull=True) | Q(target_section__iexact="") | Q(target_section__iexact=student_section))

        counts = {}
        for cat_choice in StudyMaterial.Category.choices:
            code, label = cat_choice
            if code == StudyMaterial.Category.LAB_SESSIONS and not is_high_school:
                continue
            counts[code] = qs.filter(category=code).count()
        return counts

    def get_materials(self, obj):
        student_section = self.context.get("student_section")
        selected_category = self.context.get("selected_category")
        search_query = self.context.get("search_query")
        is_high_school = self.get_has_lab_sessions(obj)

        qs = obj.materials.filter(is_published=True)

        # Class IX/X lab session protection
        if not is_high_school:
            qs = qs.exclude(category=StudyMaterial.Category.LAB_SESSIONS)

        # Section filter
        if student_section:
            from django.db.models import Q
            qs = qs.filter(Q(target_section__isnull=True) | Q(target_section__iexact="") | Q(target_section__iexact=student_section))

        # Category filter
        if selected_category:
            qs = qs.filter(category__iexact=selected_category)

        # Search filter
        if search_query:
            from django.db.models import Q
            qs = qs.filter(
                Q(title__icontains=search_query)
                | Q(description__icontains=search_query)
                | Q(chapter_or_unit__icontains=search_query)
            )

        qs = qs.order_by("-created_at", "-id")
        return StudyMaterialSerializer(qs, many=True, context=self.context).data
