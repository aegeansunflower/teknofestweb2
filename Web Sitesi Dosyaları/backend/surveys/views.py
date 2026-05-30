from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from .models import Survey, Choice
from .serializers import SurveySerializer

class SurveyViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API endpoint that allows active surveys to be viewed.
    """
    queryset = Survey.objects.filter(is_active=True).order_by('-created_at')
    serializer_class = SurveySerializer

    @action(detail=True, methods=['post'], url_path='vote')
    def vote(self, request, pk=None):
        survey = self.get_object()
        choice_ids = request.data.get('choice_ids', [])

        if not choice_ids:
            return Response(
                {"error": "Hiçbir seçenek gönderilmedi."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Basic validation: ensure all choices belong to questions in this survey
        valid_choices = Choice.objects.filter(
            id__in=choice_ids,
            question__survey=survey
        )

        if not valid_choices.exists():
            return Response(
                {"error": "Geçersiz seçenekler seçildi."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Atomic increment of votes
        with transaction.atomic():
            for choice in valid_choices:
                choice.votes += 1
                choice.save()

        # Return updated survey with updated vote counts
        serializer = self.get_serializer(survey)
        return Response(serializer.data, status=status.HTTP_200_OK)
